import AppleSpinner from "@/components/AppleSpinner";
import ClipArt from "@/components/ClipArt";
import {
  logoutUser,
  resendVerificationEmail,
  verifyAndSyncUser,
} from "@/sevices/authService";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Pressable, Text, View, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "../../firebaseConfig";

export default function EmailVerificationScreen() {
  const colorScheme = useColorScheme();
  const primarySpinnerColor = colorScheme === "dark" ? "#171717" : "#FFFFFF";

  const [cooldown, setCooldown] = useState(30);
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

const handleVerifyCheck = async () => {
  if (checking) return;

  setStatusMessage("");
  setIsError(false);
  setChecking(true);

  try {
    const isVerified = await verifyAndSyncUser();

    if (isVerified) {
      router.replace("/home");
      // Keep checking=true during navigation to prevent button flicker
    } else {
      setIsError(true);
      setStatusMessage("Email not verified yet. Please click the link in your inbox.");
      setChecking(false);
    }
  } catch (e) {
    setIsError(true);
    setStatusMessage("Something went wrong. Please try again.");
    console.error("Verification check failed:", e);
    setChecking(false);
  }
};


  const handleResend = async () => {
    if (resending || cooldown > 0) return;
    setStatusMessage("");
    setIsError(false);
    setResending(true);

    try {
      await resendVerificationEmail();
      setCooldown(30);
      setStatusMessage("Verification link sent! Check your inbox.");
    } catch {
      setIsError(true);
      setStatusMessage("Failed to resend email. Please try again later.");
    } finally {
      setResending(false);
    }
  };

  const handleSkipForNow = () => {
    router.replace("/(tabs)");
  };

  const handleBackToLogin = async () => {
    await logoutUser();
    router.replace("/");
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-200 dark:bg-neutral-800 px-6 justify-between py-8">
      {/* Top Section */}
      <View className="flex-1 items-center justify-center gap-6">
        <View className="animate-bounce">
          <ClipArt source={require("@/assets/clipArt/checkEmail.png")} />
        </View>

        <View className="w-16 h-1 rounded-full bg-neutral-400 dark:bg-neutral-600" />

        <View className="items-center gap-2 px-2">
          <Text className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 text-center">
            Verify Your Email
          </Text>

          <Text className="text-base text-neutral-600 dark:text-neutral-400 text-center leading-6">
            We’ve sent a verification link to{"\n"}
            <Text className="font-semibold text-neutral-900 dark:text-neutral-100">
              {auth.currentUser?.email || "your email"}
            </Text>
          </Text>

          <Text className="text-sm text-neutral-500 dark:text-neutral-400 text-center mt-1">
            Verify now to unlock all features, or skip and verify later.
          </Text>
        </View>

        {statusMessage ? (
          <View className="px-4 py-2.5 rounded-lg bg-neutral-300/70 dark:bg-neutral-700/70">
            <Text
              className={`text-sm font-medium text-center ${
                isError
                  ? "text-red-500"
                  : "text-emerald-700 dark:text-emerald-400"
              }`}
            >
              {statusMessage}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Bottom Action Buttons */}
      <View className="w-full gap-3">
        {/* Primary: Check Verification */}
        <Pressable
          onPress={handleVerifyCheck}
          disabled={checking}
          className="w-full h-12 items-center justify-center rounded-lg bg-neutral-900 active:opacity-80 dark:bg-neutral-100"
        >
          {checking ? (
            <AppleSpinner size={24} color={primarySpinnerColor} />
          ) : (
            <Text className="text-base font-bold text-white dark:text-neutral-900">
              I’ve Verified My Email
            </Text>
          )}
        </Pressable>

        {/* Secondary: Resend Email */}
        <Pressable
          onPress={handleResend}
          disabled={resending || cooldown > 0}
          className={`w-full h-12 items-center justify-center rounded-lg border border-neutral-400 dark:border-neutral-600 active:opacity-70 ${
            cooldown > 0 ? "opacity-40" : ""
          }`}
        >
          {resending ? (
            <AppleSpinner size={24} color="#737373" />
          ) : (
            <Text className="text-base font-semibold text-neutral-800 dark:text-neutral-200">
              {cooldown > 0
                ? `Resend Email in ${cooldown}s`
                : "Resend Verification Email"}
            </Text>
          )}
        </Pressable>

        {/* Skip for Now */}
        <Pressable
          onPress={handleSkipForNow}
          className="w-full h-11 items-center justify-center rounded-lg bg-neutral-300/80 dark:bg-neutral-700/80 active:opacity-70"
        >
          <Text className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
            Skip for Now
          </Text>
        </Pressable>

        {/* Back to Login */}
        <Pressable
          onPress={handleBackToLogin}
          className="py-1.5 items-center justify-center active:opacity-60"
        >
          <Text className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
            Wrong email?{" "}
            <Text className="underline font-semibold">Back to Login</Text>
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
