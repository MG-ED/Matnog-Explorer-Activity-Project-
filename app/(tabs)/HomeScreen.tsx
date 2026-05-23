import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Image,
  PanResponder,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { GalleryIcon } from "@/components/icons/fileicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// How many px the rounded card top overlaps the bottom of the hero
const OVERLAP = 26;

export default function HomeScreen(): React.JSX.Element {
  const router = useRouter();

  // ── Viewport dimensions (always correct on all platforms) ────────
  const { width, height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Account for tab bar so card content is never hidden beneath it
  const TAB_BAR_HEIGHT = Platform.OS === "ios" ? 80 : 60 + insets.bottom;
  const HERO_HEIGHT = Math.floor(screenHeight * 0.75) + OVERLAP;
  const CARD_TOP = Math.floor(screenHeight * 0.75);
  const CARD_HEIGHT = Math.floor(screenHeight * 0.75);
  const SLIDE_UP_DISTANCE = Math.floor(screenHeight * 0.5);
  // ── Animation refs ───────────────────────────────────────────────
  const cardAnim = useRef(new Animated.Value(0)).current;
  const arrowAnim = useRef(new Animated.Value(0)).current;
  const dimAnim = useRef(new Animated.Value(0)).current;
  const [expanded, setExpanded] = useState(false);

  const SPRING_CFG = {
    tension: 58,
    friction: 12,
    useNativeDriver: true,
  } as const;

  const animateTo = (toExpanded: boolean) => {
    Animated.parallel([
      Animated.spring(cardAnim, {
        toValue: toExpanded ? -SLIDE_UP_DISTANCE : 0,
        ...SPRING_CFG,
      }),
      Animated.spring(arrowAnim, {
        toValue: toExpanded ? 1 : 0,
        ...SPRING_CFG,
      }),
      Animated.timing(dimAnim, {
        toValue: toExpanded ? 1 : 0,
        duration: 260,
        useNativeDriver: true,
      }),
    ]).start();
    setExpanded(toExpanded);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderRelease: (_, gs) => {
        if (gs.dy < -30 && !expanded) animateTo(true);
        if (gs.dy > 30 && expanded) animateTo(false);
      },
    }),
  ).current;

  const arrowRotation = arrowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const heroDimOpacity = dimAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.45],
  });

  return (
    <View style={[styles.container, { width, height: screenHeight }]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      <View style={[styles.heroBanner, { width, height: HERO_HEIGHT }]}>
        <Image
          source={require("@/assets/matnogpicture/hero.jpg")}
          style={styles.heroImage}
          resizeMode="cover"
        />

        {/* Darkens bottom of hero so title text is readable */}
        <View style={styles.heroGradientBottom} />

        {/* Dynamic dim layer when card is expanded */}
        <Animated.View
          style={[styles.heroDimOverlay, { opacity: heroDimOpacity }]}
          pointerEvents="none"
        />

        {/* Tap dim area to collapse card */}
        {expanded && (
          <TouchableOpacity
            style={StyleSheet.absoluteFillObject}
            activeOpacity={1}
            onPress={() => animateTo(false)}
          />
        )}

        {/* Location badge */}
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>🏝 Matnog, Sorsogon</Text>
        </View>

        {/* App title + tagline */}
        <View style={styles.heroTextWrap}>
          <Text style={styles.appTitle}>Matnog Explorer</Text>
          <Text style={styles.heroTagline}>
            Your guide to hidden island gems
          </Text>
        </View>
      </View>

      <Animated.View
        style={[
          styles.card,
          {
            top: CARD_TOP,
            height: CARD_HEIGHT,
            transform: [{ translateY: cardAnim }],
          },
        ]}
      >
        {/* Handle: tap or swipe up/down */}
        <TouchableOpacity
          style={styles.handleArea}
          activeOpacity={0.65}
          onPress={() => animateTo(!expanded)}
          {...panResponder.panHandlers}
          accessible
          accessibilityLabel={expanded ? "Collapse card" : "Expand card"}
          accessibilityRole="button"
        >
          {/* Chevron icon: two angled bars forming a ^ shape */}
          <Animated.View
            style={[
              styles.chevronWrap,
              { transform: [{ rotate: arrowRotation }] },
            ]}
          >
            <View style={styles.chevronLeft} />
            <View style={styles.chevronRight} />
          </Animated.View>
        </TouchableOpacity>

        {/* Content — scrollable always so content is reachable */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.cardContent,
            { paddingBottom: TAB_BAR_HEIGHT },
          ]}
          scrollEnabled={true}
          style={{ flex: 1 }}
        >
          <Text style={styles.cardSubtitle}>
            Discover breathtaking landscapes, historic landmarks, and pristine
            beaches across Matnog's hidden shores.
          </Text>

          {/* Quick stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNum}>12</Text>
              <Text style={styles.statLabel}>Places</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>5</Text>
              <Text style={styles.statLabel}>Islands</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>3</Text>
              <Text style={styles.statLabel}>Tours</Text>
            </View>
          </View>

          {/* Action buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push("/(tabs)/GalleryScreen")}
              activeOpacity={0.85}
            >
              <GalleryIcon color="#fff" />
              <Text style={styles.primaryButtonText}>View Gallery</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Outer shell — width/height applied inline from useWindowDimensions
  container: {
    backgroundColor: "#0f1f5c",
    overflow: "hidden",
  },

  /* ── Hero ── */
  heroBanner: {
    position: "absolute",
    top: 0,
    left: 0,
    // width/height applied inline
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroGradientBottom: {
    ...StyleSheet.absoluteFillObject,
    top: "0%",
    backgroundColor: "rgba(8, 16, 50, 0.46)",
  },
  heroDimOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
  },
  heroBadge: {
    position: "absolute",
    top: 48, // give room for status bar on taller hero
    left: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  heroBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  heroTextWrap: {
    position: "absolute",
    bottom: 60, // sit comfortably above the card's rounded top
    left: 20,
    right: 20,
  },
  appTitle: {
    fontSize: 36,
    fontWeight: "800",
    color: "#ffffff",
    letterSpacing: 0.4,
    textShadowColor: "rgba(0,0,0,0.45)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
    marginBottom: 6,
  },
  heroTagline: {
    fontSize: 16,
    color: "rgba(255,255,255,0.88)",
    fontWeight: "500",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  /* ── Card ── */
  // position:absolute, top, height all injected inline
  card: {
    position: "absolute",
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 14,
    flexDirection: "column",
  },

  /* ── Handle ── */
  handleArea: {
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 10,
    paddingHorizontal: 80,
  },
  handlePill: {
    width: 40,
    height: 4,
    backgroundColor: "#cbd5e1",
    borderRadius: 2,
  },
  chevronWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    width: 24,
    height: 14,
  },
  chevronLeft: {
    width: 12,
    height: 2.5,
    backgroundColor: "#94a3b8",
    borderRadius: 2,
    transform: [{ rotate: "-45deg" }],
    marginRight: -2,
  },
  chevronRight: {
    width: 12,
    height: 2.5,
    backgroundColor: "#94a3b8",
    borderRadius: 2,
    transform: [{ rotate: "45deg" }],
    marginLeft: -2,
  },

  /* ── Card content ── */
  cardContent: {
    gap: 20,
    paddingHorizontal: 22,
    paddingBottom: 20,
  },
  cardSubtitle: {
    fontSize: 15,
    color: "#64748b",
    lineHeight: 23,
    textAlign: "center",
  },

  /* Stats */
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    paddingVertical: 16,
    paddingHorizontal: 10,
  },
  statItem: { flex: 1, alignItems: "center" },
  statNum: { fontSize: 24, fontWeight: "800", color: "#1A56DB" },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 2,
  },
  statDivider: { width: 1, height: 36, backgroundColor: "#e2e8f0" },

  /* Buttons */
  buttonContainer: { gap: 12 },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1A56DB",
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
    shadowColor: "#1A56DB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
    borderWidth: 2,
    borderColor: "#1A56DB",
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  secondaryButtonText: {
    color: "#1A56DB",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
