import { CAMPUS_PLACES, CampusPlace } from "@/constants/campusData";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Dimensions,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function DetailsScreen(): React.JSX.Element {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const place: CampusPlace | undefined = CAMPUS_PLACES.find((p) => p.id === id);

  if (!place) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Place not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* ── HERO IMAGE ── */}
      {/* ✅ FIX: height increased from 260 → 340 so the photo is fully visible */}
      <View style={styles.imageContainer}>
        <Image
          source={place.image}
          style={styles.heroImage}
          resizeMode="cover"
        />

        {/*
          ✅ FIX: replaced the two-layer overlay with a SINGLE full-image overlay.
          Root cause of the stripe: two semi-transparent Views placed at different
          vertical positions always produce a visible seam where they meet —
          either a bright unmasked band (if they don't overlap) or a darker
          compound-opacity band (if they do overlap, since alpha compounds).
          There is no way to make two separate rgba Views look like a smooth
          gradient — only a real gradient library can do that.

          Solution: one View covering the entire image at a single opacity.
          The back button has its own frosted-glass circle so it stays legible.
          The title has textShadow so it stays readable even without a heavy
          bottom darkening. A uniform 0.42 opacity dim looks natural and clean.
        */}
        <View style={styles.overlay} />

        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        {/* Place category tag + title on the image */}
        <View style={styles.heroTitleWrap}>
          <View
            style={[
              styles.categoryBadge,
              { backgroundColor: place.color ?? "#1A56DB" },
            ]}
          >
            <Text style={styles.categoryBadgeText}>{place.description}</Text>
          </View>
          <Text style={styles.heroTitle}>{place.title}</Text>
        </View>
      </View>

      {/* ── SCROLLABLE BODY (white pull-up card) ── */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ About</Text>
          <Text style={styles.sectionText}>{place.fullDescription}</Text>
        </View>

        {/* Operating Hours */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⏰ Operating Hours</Text>
          <View style={styles.hoursBox}>
            <Text style={styles.hoursText}>{place.hours}</Text>
          </View>
        </View>

        {/* Facilities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>✅ Services</Text>
          <View style={styles.facilitiesGrid}>
            {place.facilities.map((facility: string, index: number) => (
              <View key={index} style={styles.facilityChip}>
                <Text style={styles.facilityText}>{facility}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },

  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontSize: 16, color: "#94A3B8" },

  /* ── Hero ── */
  imageContainer: {
    // ✅ FIX: was 260 — now 340 so the whole photo is visible, not cramped
    height: 340,
    width,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },

  // ✅ FIX: single full-image overlay replaces the two-layer approach.
  // Two partial Views always produce a seam — either a bright unmasked gap
  // or a darker compound band where their alphas multiply. A single uniform
  // rgba dim over the whole image has no seam by definition.
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10, 20, 60, 0.42)",
  },

  backBtn: {
    position: "absolute",
    top: 48, // accounts for translucent status bar
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.22)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  backArrow: {
    fontSize: 30,
    color: "#fff",
    lineHeight: 36,
    fontWeight: "300",
  },

  heroTitleWrap: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  categoryBadgeText: {
    fontSize: 12,
    color: "#1A3C8F",
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: "#ffffff",
    textShadowColor: "rgba(0,0,0,0.35)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
    lineHeight: 36,
  },

  /* ── Body ── */
  // ✅ FIX: white card that slides up over the hero edge for a layered feel
  scrollView: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -22,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 24,
  },

  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A3C8F",
    marginBottom: 10,
  },
  sectionText: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 23,
  },

  hoursBox: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 3,
    borderLeftColor: "#1A56DB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#EEF2FF",
  },
  hoursText: { fontSize: 14, color: "#374151", lineHeight: 24 },

  facilitiesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  facilityChip: {
    backgroundColor: "#EEF2FF",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "#C7D7FA",
  },
  facilityText: { fontSize: 13, color: "#1A56DB", fontWeight: "600" },
});
