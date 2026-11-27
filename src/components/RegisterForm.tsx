import FormInput from "@/components/FormInput";
import * as Validators from "@/utils/validators";
import { ComponentRef, useRef } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import AppleSpinner from "@/components/AppleSpinner";

type RegisterFormProps = {
  username: string;
  email: string;
  password: string;
  setUsername: (value: string) => void;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  onRegister: () => void;
  error: boolean;
  errorField: string;
  isLoading: boolean;
};

export default function RegisterForm({
  username,
  email,
  password,
  setUsername,
  setEmail,
  setPassword,
  onRegister,
  error,
  errorField,
  isLoading,
}: RegisterFormProps) {
  const usernameRef = useRef<ComponentRef<typeof TextInput>>(null);
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const isEmpty = !username.trim() || !email.trim() || !password.trim();

  return (
    <View className="flex flex-col gap-4 w-full justify-center items-center px-5">
      <View className="flex flex-col w-full gap-1">
        <Text className="text-neutral-900 dark:text-neutral-100 text-3xl font-bold tracking-tight">
          Create Account
        </Text>

        <Text className="text-neutral-600 dark:text-neutral-400 text-base">
          Join us by creating your account
        </Text>
      </View>

      <FormInput
        ref={usernameRef}
        placeholder="Username"
        onChangeText={setUsername}
        value={username}
        type="text"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailRef.current?.focus()}
        className="w-full"
      />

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
          if (!isEmpty) onRegister();
        }}
        className="w-full"
      />

      <Pressable
        onPress={onRegister}
        disabled={isEmpty}
        className="w-full h-12 items-center justify-center rounded-lg bg-neutral-900 active:opacity-80 disabled:opacity-40 dark:bg-neutral-100"
      >
        {isLoading ? (
          <AppleSpinner size={24} />
        ) : (
          <Text className="text-base font-bold text-white dark:text-neutral-900">
            Register
          </Text>
        )}
      </Pressable>

      <View className="w-full items-center">
        {error ? (
          <Text className="text-red-500 text-sm font-medium">
            {errorField} is incorrect
          </Text>
        ) : null}
      </View>
    </View>
  );
}
