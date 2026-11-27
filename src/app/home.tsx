import { logoutUser } from "@/sevices/authService";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, Text, View, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "../../firebaseConfig";

type TabType = "overview" | "features" | "profile";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const user = auth.currentUser;
  const isVerified = user?.emailVerified ?? false;

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/");
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-200 dark:bg-neutral-800 justify-between">
      {/* Top Header */}
      <View className="px-6 pt-4 pb-2 flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
          {activeTab === "overview"
            ? "Home"
            : activeTab === "features"
            ? "Pro Features"
            : "Profile"}
        </Text>

        <Pressable
          onPress={handleLogout}
          className="px-3.5 py-2 rounded-lg bg-neutral-300 dark:bg-neutral-700 active:opacity-70"
        >
          <Text className="text-sm font-semibold text-red-500">Logout</Text>
        </Pressable>
      </View>

      {/* Main Page Content (Switches based on activeTab) */}
      <View className="flex-1 px-6 pt-4">
        {activeTab === "overview" && (
          <View className="gap-4">
            {!isVerified && (
              <Pressable
                onPress={() => router.push("/emailVerification")}
                className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/40"
              >
                <Text className="text-sm font-bold text-amber-600 dark:text-amber-400">
                  Verify Email to Unlock Pro Features
                </Text>
                <Text className="text-xs text-neutral-600 dark:text-neutral-300 mt-1">
                  Tap here to verify your email address.
                </Text>
              </Pressable>
            )}

            <View className="p-5 rounded-2xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700">
              <Text className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                Welcome, {user?.displayName || "User"}!
              </Text>
              <Text className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                This is your main overview tab.
              </Text>
            </View>
          </View>
        )}

        {activeTab === "features" && (
          <View className="p-5 rounded-2xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700">
            {isVerified ? (
              <Text className="text-base font-semibold text-emerald-500">
                Unlocked! Here are your additional features.
              </Text>
            ) : (
              <View className="gap-3">
                <Text className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                  Locked Feature
                </Text>
                <Text className="text-sm text-neutral-500 dark:text-neutral-400">
                  Verify your email to access this section.
                </Text>
                <Pressable
                  onPress={() => router.push("/emailVerification")}
                  className="py-2.5 px-4 rounded-lg bg-neutral-900 dark:bg-neutral-100 self-start"
                >
                  <Text className="text-sm font-bold text-white dark:text-neutral-900">
                    Verify Now
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        )}

        {activeTab === "profile" && (
          <View className="p-5 rounded-2xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 gap-2">
            <Text className="text-sm text-neutral-500 dark:text-neutral-400">
              Name:{" "}
              <Text className="font-semibold text-neutral-900 dark:text-neutral-100">
                {user?.displayName}
              </Text>
            </Text>
            <Text className="text-sm text-neutral-500 dark:text-neutral-400">
              Email:{" "}
              <Text className="font-semibold text-neutral-900 dark:text-neutral-100">
                {user?.email}
              </Text>
            </Text>
          </View>
        )}
      </View>

      {/* Bottom Tab Bar Inside the Page */}
      <View className="flex-row border-t border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 py-2">
        {(
          [
            { key: "overview", label: "Home", icon: "home" },
            { key: "features", label: "Features", icon: "sparkles" },
            { key: "profile", label: "Profile", icon: "person" },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.key;
          const color = isActive
            ? isDark
              ? "#F5F5F5"
              : "#171717"
            : "#737373";

          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              className="flex-1 items-center justify-center py-1.5 gap-1"
            >
              <Ionicons
                name={(isActive ? tab.icon : `${tab.icon}-outline`) as any}
                size={22}
                color={color}
              />
              <Text
                className={`text-xs font-semibold ${
                  isActive
                    ? "text-neutral-900 dark:text-neutral-100"
                    : "text-neutral-500"
                }`}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
