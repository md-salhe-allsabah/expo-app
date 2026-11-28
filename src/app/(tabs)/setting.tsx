import {
  getUserEmail,
  getUserName,
  isEmailVerified,
  lastLogin,
  logout,
} from "@/sevices/userDetails";
import { onAuthStateChanged } from "firebase/auth";
import React, { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "../../../firebaseConfig";

const Settings = () => {
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [emailVerified, setEmailVerified] = useState("");
  const [lastLoginDate, setLastLoginDate] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, () => {
      setUserName(getUserName(auth));
      setUserEmail(getUserEmail(auth));
      setEmailVerified(isEmailVerified(auth) ? "Yes" : "No");

      const rawLogin = lastLogin(auth);
      setLastLoginDate(
        rawLogin ? new Date(rawLogin).toLocaleString() : "Not found"
      );
    });

    return unsubscribe;
  }, []);

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className="flex-1 bg-neutral-300 dark:bg-neutral-800"
    >
      {/* Header */}
      <View className="flex items-center justify-center bg-neutral-300 dark:bg-neutral-800 border-b border-neutral-400 dark:border-neutral-600 pt-1 pb-2">
        <Text className="text-neutral-700 font-instrument tracking-wider dark:text-neutral-300 font-bold text-2xl">
          Allsabah's App
        </Text>
      </View>

      {/* Account Details */}
      <View className="flex-1 px-5 pt-6">
        <View className="bg-neutral-200 dark:bg-neutral-700 rounded-2xl px-4 py-2 border border-neutral-400/50 dark:border-neutral-600">
          {/* Row 1: State on left, Label on right */}
          <View className="flex-row items-center justify-between py-3 border-b border-neutral-300 dark:border-neutral-600">
            <Text
              numberOfLines={1}
              className="flex-1 mr-4 text-base font-medium text-neutral-800 dark:text-neutral-100"
            >
              {userName}
            </Text>
            <Text className="text-xs uppercase text-neutral-500 dark:text-neutral-400">
              Name
            </Text>
          </View>

          {/* Row 2 */}
          <View className="flex-row items-center justify-between py-3 border-b border-neutral-300 dark:border-neutral-600">
            <Text
              numberOfLines={1}
              className="flex-1 mr-4 text-base font-medium text-neutral-800 dark:text-neutral-100"
            >
              {userEmail}
            </Text>
            <Text className="text-xs uppercase text-neutral-500 dark:text-neutral-400">
              Email
            </Text>
          </View>

          {/* Row 3 */}
          <View className="flex-row items-center justify-between py-3 border-b border-neutral-300 dark:border-neutral-600">
            <Text className="flex-1 mr-4 text-base font-medium text-neutral-800 dark:text-neutral-100">
              {emailVerified}
            </Text>
            <Text className="text-xs uppercase text-neutral-500 dark:text-neutral-400">
              Email Verified
            </Text>
          </View>

          {/* Row 4 */}
          <View className="flex-row items-center justify-between py-3">
            <Text
              numberOfLines={1}
              className="flex-1 mr-4 text-base font-medium text-neutral-800 dark:text-neutral-100"
            >
              {lastLoginDate}
            </Text>
            <Text className="text-xs uppercase text-neutral-500 dark:text-neutral-400">
              Last Login
            </Text>
          </View>
        </View>

        {/* Logout Button */}
        <Pressable
          onPress={() => logout(auth)}
          className="mt-6 bg-red-500 dark:bg-red-600 py-3 rounded-xl items-center"
        >
          <Text className="text-white font-semibold text-base">Logout</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default Settings;
