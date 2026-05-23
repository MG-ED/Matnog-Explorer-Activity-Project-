import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import {
  GalleryIcon,
  HomeIcon,
  ProfileIcon,
} from "@/components/icons/fileicons";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  // On Android, we must add the bottom safe-area inset so the tab bar
  // sits ABOVE the system navigation bar (back / home / recents buttons)
  // instead of being hidden behind it.
  const tabBarHeight = Platform.OS === "ios" ? 80 : 60 + insets.bottom;
  const tabBarPaddingBottom = Platform.OS === "ios" ? 20 : insets.bottom + 8;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#1A56DB",
        tabBarInactiveTintColor: "#94A3B8",
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#F1F5F9",
          paddingBottom: tabBarPaddingBottom,
          paddingTop: 8,
          height: tabBarHeight,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 2,
        },
      }}
    >
      {/* HOME */}
      <Tabs.Screen
        name="HomeScreen"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => <HomeIcon focused={focused} />,
        }}
      />

      {/* GALLERY */}
      <Tabs.Screen
        name="GalleryScreen"
        options={{
          title: "Gallery",
          tabBarIcon: ({ focused }) => <GalleryIcon focused={focused} />,
        }}
      />

      {/* PROFILE */}
      <Tabs.Screen
        name="ProfileScreen"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => <ProfileIcon focused={focused} />,
        }}
      />

      {/* HIDDEN SCREENS */}
      <Tabs.Screen
        name="DetailsScreen"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="index"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
