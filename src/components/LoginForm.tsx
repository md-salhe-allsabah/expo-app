import AppleSpinner from "@/components/AppleSpinner";
import FormInput from "@/components/FormInput";
import { ComponentRef, useRef } from "react";
import { Pressable, Text, TextInput, View, useColorScheme } from "react-native";

type FormProps = {
  email: string;
  password: string;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  onLogin: () => void;
  error: boolean;
  errorField: string;
  isLoading: boolean;
};

export default function LoginForm({
  email,
  password,
  setEmail,
  setPassword,
  onLogin,
  error,
  errorField,
  isLoading,
}: FormProps) {
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const colorScheme = useColorScheme();

  const isDisabled = !email.trim() || !password.trim() || isLoading;

  // Match spinner contrast to your button background (white in light mode, dark in dark mode)
  const spinnerColor = colorScheme === "dark" ? "#171717" : "#FFFFFF";

  return (
    <View className="flex flex-col gap-4 w-full justify-center items-center px-5">
      <View className="flex flex-col w-full gap-1">
        <Text className="text-neutral-900 dark:text-neutral-100 text-3xl font-bold tracking-tight">
          Hey User!
        </Text>

        <Text className="text-neutral-600 dark:text-neutral-400 text-base">
          I'm Waiting for you behind this Screen
        </Text>
      </View>

      <FormInput
        ref={emailRef}
        placeholder="Email"
        onChangeText={setEmail}
        value={email}
        type="email"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
        className="w-full"
      />

      <FormInput
        ref={passwordRef}
        placeholder="Password"
        onChangeText={setPassword}
        value={password}
        type="password"
        returnKeyType="done"
        onSubmitEditing={() => {
          if (!isDisabled) onLogin();
        }}
        className="w-full"
      />

      <Pressable
        onPress={onLogin}
        disabled={isDisabled}
        className="w-full h-12 items-center justify-center rounded-lg bg-neutral-900 active:opacity-80 disabled:opacity-40 dark:bg-neutral-100"
      >
        {isLoading ? (
          <AppleSpinner size={24} color={spinnerColor} />
        ) : (
          <Text className="text-base font-bold text-white dark:text-neutral-900">
            Login
          </Text>
        )}
      </Pressable>

      <View className="w-full items-center">
        {error ? (
          <Text className="text-red-500 text-sm font-medium">
            {errorField}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
