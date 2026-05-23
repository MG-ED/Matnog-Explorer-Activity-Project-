import { CAMPUS_PLACES, CampusPlace } from "@/constants/campusData";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  ListRenderItemInfo,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ─── Types ────────────────────────────────────────────────────────────────────

interface UserPhoto {
  id: string;
  uri: string;
  caption: string;
  addedAt: number;
}

const STORAGE_KEY = "gallery_user_photos";
type Tab = "places" | "myphotos";

// ─── Storage helpers ──────────────────────────────────────────────────────────

async function loadUserPhotos(): Promise<UserPhoto[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const photos = raw ? (JSON.parse(raw) as UserPhoto[]) : [];
    // Drop any stale blob:// URIs that don't survive page reloads
    return photos.filter(
      (p) =>
        p.uri.startsWith("data:") ||
        p.uri.startsWith("file:") ||
        p.uri.startsWith("http"),
    );
  } catch {
    return [];
  }
}

async function saveUserPhotos(photos: UserPhoto[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function GalleryScreen(): React.JSX.Element {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const CARD_SIZE = (width - 48) / 2;

  const [activeTab, setActiveTab] = useState<Tab>("places");
  const [userPhotos, setUserPhotos] = useState<UserPhoto[]>([]);
  const [uploading, setUploading] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<UserPhoto | null>(null);

  useEffect(() => {
    loadUserPhotos().then(setUserPhotos);
  }, []);

  // ── Upload ──────────────────────────────────────────────────────
  const handleUpload = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Please allow access to your photo library in Settings.",
      );
      return;
    }

    setUploading(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.85,
        selectionLimit: 20,
        base64: true,
      });

      if (!result.canceled && result.assets.length > 0) {
        const newPhotos: UserPhoto[] = result.assets.map((asset) => ({
          id: `user_${Date.now()}_${Math.random().toString(36).slice(2)}`,
          // Use base64 data URI so it survives page reloads on web
          uri: asset.base64
            ? `data:image/jpeg;base64,${asset.base64}`
            : asset.uri,
          caption: asset.fileName?.replace(/\.[^.]+$/, "") ?? "My Photo",
          addedAt: Date.now(),
        }));

        const updated = [...newPhotos, ...userPhotos];
        setUserPhotos(updated);
        await saveUserPhotos(updated);
        setActiveTab("myphotos");
      }
    } finally {
      setUploading(false);
    }
  }, [userPhotos]);

  // ── Delete ──────────────────────────────────────────────────────
  const handleDelete = useCallback(
    (id: string) => {
      const doDelete = async () => {
        const updated = userPhotos.filter((p) => p.id !== id);
        setUserPhotos(updated);
        await saveUserPhotos(updated);
        setPreviewPhoto(null);
      };

      if (Platform.OS === "web") {
        // Alert.alert multi-button dialogs are silently broken on Expo web —
        // use the browser's native confirm() instead.
        if (window.confirm("Remove this photo from your album?")) {
          doDelete();
        }
      } else {
        Alert.alert("Remove photo", "Remove this photo from your album?", [
          { text: "Cancel", style: "cancel" },
          { text: "Remove", style: "destructive", onPress: doDelete },
        ]);
      }
    },
    [userPhotos],
  );

  // ─── Places tab card ──────────────────────────────────────────────
  const renderPlaceCard = ({
    item,
  }: ListRenderItemInfo<CampusPlace>): React.JSX.Element => (
    <TouchableOpacity
      style={[styles.card, { width: CARD_SIZE }]}
      onPress={() =>
        router.push({
          pathname: "/(tabs)/DetailsScreen",
          params: { id: item.id },
        })
      }
      activeOpacity={0.88}
    >
      <View style={[styles.imageWrapper, { height: CARD_SIZE * 0.9 }]}>
        <Image
          source={item.image}
          style={styles.cardImage}
          resizeMode="cover"
        />
        <View style={styles.imageGradient} />
        <Text style={styles.overlayTitle}>{item.title}</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.cardDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.cardFooter}>
          <Text style={styles.viewMore}>View details →</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // ─── My Photos tab ────────────────────────────────────────────────
  const PHOTO_SIZE = (width - 52) / 3;

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gallery</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* ── Tabs ── */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "places" && styles.tabActive]}
          onPress={() => setActiveTab("places")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "places" && styles.tabTextActive,
            ]}
          >
            🏝 Places
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "myphotos" && styles.tabActive]}
          onPress={() => setActiveTab("myphotos")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "myphotos" && styles.tabTextActive,
            ]}
          >
            📸 My Photos{userPhotos.length > 0 ? `  ${userPhotos.length}` : ""}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Tab content ── */}
      {activeTab === "places" ? (
        <FlatList<CampusPlace>
          key="places-grid"
          data={CAMPUS_PLACES}
          renderItem={renderPlaceCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          initialNumToRender={CAMPUS_PLACES.length}
          maxToRenderPerBatch={CAMPUS_PLACES.length}
        />
      ) : userPhotos.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🖼️</Text>
          <Text style={styles.emptyTitle}>No photos yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap "+ Add" to upload photos from your device
          </Text>
          <TouchableOpacity
            style={styles.emptyAddBtn}
            onPress={handleUpload}
            activeOpacity={0.85}
          >
            <Text style={styles.emptyAddBtnText}>+ Add Photos</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList<UserPhoto>
          key="photos-grid"
          data={[...userPhotos].sort((a, b) => b.addedAt - a.addedAt)}
          keyExtractor={(item) => item.id}
          numColumns={3}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.photoGrid}
          ListHeaderComponent={
            /* Album header */
            <View style={styles.albumHeader}>
              <View>
                <Text style={styles.albumTitle}>My Album</Text>
                <Text style={styles.albumCount}>
                  {userPhotos.length} photo{userPhotos.length !== 1 ? "s" : ""}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.addMoreBtn}
                onPress={handleUpload}
                disabled={uploading}
                activeOpacity={0.8}
              >
                <Text style={styles.addMoreBtnText}>
                  {uploading ? "…" : "+ Add More"}
                </Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item: photo }) => (
            <View style={{ width: PHOTO_SIZE, height: PHOTO_SIZE, margin: 2 }}>
              {/* Rounded photo — overflow hidden only on this inner TouchableOpacity */}
              <TouchableOpacity
                style={styles.photoThumb}
                onPress={() => setPreviewPhoto(photo)}
                activeOpacity={0.85}
              >
                <Image
                  source={{ uri: photo.uri }}
                  style={styles.photoThumbImage}
                  resizeMode="cover"
                />
              </TouchableOpacity>

              {/* Delete button is OUTSIDE overflow:hidden so taps always register */}
              <TouchableOpacity
                style={styles.thumbDeleteBtn}
                onPress={() => handleDelete(photo.id)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.thumbDeleteText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      {/* ── Full-screen preview modal ── */}
      <Modal
        visible={previewPhoto !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewPhoto(null)}
      >
        <View style={styles.modalOverlay}>
          {previewPhoto && (
            <>
              <Image
                source={{ uri: previewPhoto.uri }}
                style={styles.modalImage}
                resizeMode="contain"
              />
              <View style={styles.modalCaption}>
                <Text style={styles.modalCaptionText}>
                  {previewPhoto.caption}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => setPreviewPhoto(null)}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalDelete}
                onPress={() => handleDelete(previewPhoto.id)}
              >
                <Text style={styles.modalDeleteText}>🗑 Remove</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  backArrow: {
    fontSize: 32,
    color: "#1A56DB",
    lineHeight: 36,
    fontWeight: "300",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1A3C8F",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  uploadBtn: {
    backgroundColor: "#1A56DB",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  uploadBtnDisabled: { backgroundColor: "#93B4F5" },
  uploadBtnText: { color: "#fff", fontSize: 13, fontWeight: "700" },

  /* Tabs */
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  tab: {
    flex: 1,
    paddingVertical: 13,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabActive: { borderBottomColor: "#1A56DB" },
  tabText: { fontSize: 14, fontWeight: "600", color: "#94A3B8" },
  tabTextActive: { color: "#1A56DB" },

  /* Places grid */
  grid: { paddingHorizontal: 12, paddingTop: 16, paddingBottom: 90 },
  row: { justifyContent: "space-between", marginBottom: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#1A3C8F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  imageWrapper: { width: "100%", position: "relative" },
  cardImage: { width: "100%", height: "100%", backgroundColor: "#CBD5E1" },
  imageGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10, 30, 80, 0.22)",
  },
  overlayTitle: {
    position: "absolute",
    bottom: 8,
    left: 10,
    right: 6,
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.55)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  cardBody: { padding: 11 },
  cardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1A3C8F",
    marginBottom: 3,
  },
  cardDescription: { fontSize: 11, color: "#64748B", lineHeight: 16 },
  cardFooter: {
    marginTop: 7,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 6,
  },
  viewMore: { fontSize: 11, color: "#1A56DB", fontWeight: "600" },

  /* My Photos */
  photoGrid: { paddingBottom: 90 },
  albumHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 12,
  },
  albumTitle: { fontSize: 18, fontWeight: "800", color: "#1A3C8F" },
  albumCount: { fontSize: 12, color: "#94A3B8", marginTop: 2 },
  addMoreBtn: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#C7D7FA",
  },
  addMoreBtnText: { fontSize: 13, fontWeight: "700", color: "#1A56DB" },
  photoThumb: { flex: 1, borderRadius: 10, overflow: "hidden" },
  photoThumbImage: { width: "100%", height: "100%" },

  /* Per-thumbnail delete button */
  thumbDeleteBtn: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(220,38,38,0.92)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.4,
    shadowRadius: 2,
  },
  thumbDeleteText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "800",
    lineHeight: 14,
  },

  /* Empty state */
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 10,
  },
  emptyIcon: { fontSize: 52, marginBottom: 4 },
  emptyTitle: { fontSize: 20, fontWeight: "800", color: "#1A3C8F" },
  emptySubtitle: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 21,
  },
  emptyAddBtn: {
    marginTop: 8,
    backgroundColor: "#1A56DB",
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 14,
    shadowColor: "#1A56DB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  emptyAddBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },

  /* Preview modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalImage: { width: "100%", height: "75%" },
  modalCaption: {
    position: "absolute",
    bottom: 80,
    left: 20,
    right: 20,
    alignItems: "center",
  },
  modalCaptionText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  modalClose: {
    position: "absolute",
    top: 52,
    right: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCloseText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  modalDelete: {
    position: "absolute",
    bottom: 36,
    backgroundColor: "rgba(220,38,38,0.85)",
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
  },
  modalDeleteText: { color: "#fff", fontSize: 14, fontWeight: "700" },
});
