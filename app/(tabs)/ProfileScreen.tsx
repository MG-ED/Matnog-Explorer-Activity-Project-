import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ProfileData = {
  name: string;
  course: string;
  place: string;
  age: string;
  email: string;
  avatar: string;
  occupation: string;
};

const DEFAULT_PROFILE: ProfileData = {
  name: "Juan Dela Cruz",
  course: "Tourist",
  place: "Matnog, Sorsogon",
  age: "23",
  email: "student@email.com",
  avatar: "https://randomuser.me/api/portraits/men/32.jpg",
  occupation: "Tourist",
};

const PROFILE_STORAGE_KEY = "matnog_user_profile";

type InfoField = {
  key: keyof ProfileData;
  label: string;
  emoji: string;
  placeholder: string;
};

const INFO_FIELDS: InfoField[] = [
  {
    key: "place",
    label: "Current Place",
    emoji: "🏛️",
    placeholder: "Enter current place",
  },
  {
    key: "age",
    label: "Age",
    emoji: "🎂",
    placeholder: "Enter age",
  },
  {
    key: "email",
    label: "Email",
    emoji: "✉️",
    placeholder: "Enter email address",
  },
];

export default function ProfileScreen(): React.JSX.Element {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [draft, setDraft] = useState<ProfileData>(DEFAULT_PROFILE);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [imageLoading, setImageLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Load saved profile from storage on mount
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const saved = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
        if (saved) {
          const parsed: ProfileData = JSON.parse(saved);
          setProfile(parsed);
          setDraft(parsed);
        }
      } catch {
        // fallback to default if read fails
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleEdit = (): void => {
    setDraft({ ...profile });
    setIsEditing(true);
  };

  const handleCancel = (): void => {
    setDraft({ ...profile });
    setIsEditing(false);
  };

  const handleSave = async (): Promise<void> => {
    if (!draft.name.trim()) {
      Alert.alert("Validation", "Name cannot be empty.");
      return;
    }
    if (!draft.email.trim()) {
      Alert.alert("Validation", "Email cannot be empty.");
      return;
    }
    try {
      await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(draft));
      setProfile({ ...draft });
      setIsEditing(false);
      Alert.alert("Success", "Profile saved successfully! ✅");
    } catch {
      Alert.alert("Error", "Failed to save profile. Please try again.");
    }
  };

  const handlePickImage = async (): Promise<void> => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow access to your photo library to change your profile picture.",
      );
      return;
    }

    setImageLoading(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets.length > 0) {
        setDraft((prev) => ({ ...prev, avatar: result.assets[0].uri }));
      }
    } finally {
      setImageLoading(false);
    }
  };

  const updateField = (key: keyof ProfileData, value: string): void => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <SafeAreaView
        edges={["top", "left", "right"]}
        style={[
          styles.container,
          { alignItems: "center", justifyContent: "center" },
        ]}
      >
        <ActivityIndicator size="large" color="#1A56DB" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        {isEditing ? (
          <TouchableOpacity onPress={handleCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 50 }} />
        )}
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Profile Card */}
          <View style={styles.profileCard}>
            {/* Avatar */}
            <View style={styles.avatarWrapper}>
              {imageLoading ? (
                <View style={styles.avatarLoading}>
                  <ActivityIndicator color="#1A56DB" />
                </View>
              ) : (
                <Image
                  source={{ uri: isEditing ? draft.avatar : profile.avatar }}
                  style={styles.avatar}
                  resizeMode="cover"
                />
              )}
              {isEditing && (
                <TouchableOpacity
                  style={styles.cameraButton}
                  onPress={handlePickImage}
                >
                  <Text style={styles.cameraIcon}>📷</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Name */}
            {isEditing ? (
              <TextInput
                style={styles.nameInput}
                value={draft.name}
                onChangeText={(v) => updateField("name", v)}
                placeholder="Full Name"
                placeholderTextColor="#94A3B8"
                textAlign="center"
              />
            ) : (
              <Text style={styles.name}>{profile.name}</Text>
            )}

            {/* Course */}
            {isEditing ? (
              <TextInput
                style={styles.courseInput}
                value={draft.occupation}
                onChangeText={(v) => updateField("occupation", v)}
                placeholder="Occupation"
                placeholderTextColor="#94A3B8"
                textAlign="center"
              />
            ) : (
              <Text style={styles.course}>{profile.occupation}</Text>
            )}
          </View>

          {/* Info Section */}
          <View style={styles.infoSection}>
            <Text style={styles.infoSectionTitle}>Information</Text>
            <View style={styles.infoCard}>
              {INFO_FIELDS.map((field, index) => (
                <React.Fragment key={field.key}>
                  <View style={styles.infoRow}>
                    <View style={styles.infoIcon}>
                      <Text style={styles.iconEmoji}>{field.emoji}</Text>
                    </View>
                    <View style={styles.infoTextBlock}>
                      <Text style={styles.infoLabel}>{field.label}</Text>
                      {isEditing ? (
                        <TextInput
                          style={styles.infoInput}
                          value={draft[field.key]}
                          onChangeText={(v) => updateField(field.key, v)}
                          placeholder={field.placeholder}
                          placeholderTextColor="#CBD5E1"
                          keyboardType={
                            field.key === "email" ? "email-address" : "default"
                          }
                          autoCapitalize={
                            field.key === "email" ? "none" : "words"
                          }
                        />
                      ) : (
                        <Text style={styles.infoValue}>
                          {profile[field.key]}
                        </Text>
                      )}
                    </View>
                  </View>
                  {index < INFO_FIELDS.length - 1 && (
                    <View style={styles.infoDivider} />
                  )}
                </React.Fragment>
              ))}
            </View>
          </View>

          {/* Button */}
          <View style={styles.buttonSection}>
            {isEditing ? (
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSave}
                activeOpacity={0.85}
              >
                <Text style={styles.saveButtonText}>💾 Save Changes</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.editButton}
                onPress={handleEdit}
                activeOpacity={0.85}
              >
                <Text style={styles.editButtonText}>✏️ Edit Profile</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={{ height: 80 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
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
    letterSpacing: 0.3,
  },
  cancelText: {
    fontSize: 15,
    color: "#EF4444",
    fontWeight: "600",
    width: 50,
    textAlign: "right",
  },
  profileCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: 24,
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "#1A56DB",
  },
  avatarLoading: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "#1A56DB",
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#1A56DB",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  cameraIcon: {
    fontSize: 14,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1A3C8F",
    marginBottom: 4,
  },
  nameInput: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1A3C8F",
    borderBottomWidth: 2,
    borderBottomColor: "#1A56DB",
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginBottom: 4,
    minWidth: 200,
    textAlign: "center",
  },
  course: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
  },
  courseInput: {
    fontSize: 14,
    color: "#64748B",
    borderBottomWidth: 1.5,
    borderBottomColor: "#CBD5E1",
    paddingVertical: 4,
    paddingHorizontal: 10,
    minWidth: 180,
    textAlign: "center",
  },
  infoSection: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  infoSectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A3C8F",
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  iconEmoji: {
    fontSize: 18,
  },
  infoTextBlock: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: "#94A3B8",
    marginBottom: 2,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 14,
    color: "#1E293B",
    fontWeight: "600",
  },
  infoInput: {
    fontSize: 14,
    color: "#1E293B",
    fontWeight: "600",
    borderBottomWidth: 1.5,
    borderBottomColor: "#1A56DB",
    paddingVertical: 3,
    paddingHorizontal: 0,
  },
  infoDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginHorizontal: 16,
  },
  buttonSection: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  editButton: {
    backgroundColor: "#1A56DB",
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    shadowColor: "#1A56DB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  editButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  saveButton: {
    backgroundColor: "#16A34A",
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    shadowColor: "#16A34A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
