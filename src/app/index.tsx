import ClipArt from "@/components/ClipArt";
import LoginForm from "@/components/LoginForm";
import RegisterForm from "@/components/RegisterForm";
import ToggleForm from "@/components/ToggleForm";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  View,
} from "react-native";
import {
  checkEmailExists,
  loginUser,
  registerUser,
} from "@/sevices/authService";
import { router } from "expo-router";
import { Alert } from "react-native"; // Add Alert to your existing react-native import
import { handleLogin, handleRegister } from "@/utils/eventHandlers";
import * as Validators from "@/utils/validators";
import { UIActivityIndicator } from "react-native-indicators";
import AppleSpinner from "@/components/AppleSpinner";

/**
 * Index Component
 *
 * Main authentication screen of the application.
 * Provides login and registration forms with form validation,
 * error handling, and the ability to switch between both forms.
 *
 * Uses React Native components and custom components to create
 * a responsive authentication interface.
 */
export default function Index() {
  /**
   * Tracks the currently displayed authentication form.
   * false = Login form
   * true = Registration form
   */
  const [isRegistering, setIsRegistering] = useState(false);

  /**
   * Stores user input values for authentication.
   */
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  /**
   * Manages form validation errors.
   *
   * error - Indicates whether a validation error exists.
   * errorField - Stores the name of the field containing the error.
   */
  const [error, setError] = useState(false);
  const [errorField, setErrorField] = useState("");

  /**
   * Loads the illustration images used in the login
   * and registration screens.
   */
  const loginClipArt = require("@/assets/clipArt/loginImage.png");
  const registerClipArt = require("@/assets/clipArt/registerImage.png");

  /**
   * Handles user login form validation.
   *
   * Checks whether the email and password fields are empty
   * and validates their formats using the Validators utility.
   *
   * If validation fails, updates the error state and identifies
   * the field containing the error.
   *
   * If validation succeeds, clears existing errors.
   */
  const login = async () => {
    // 1. Clear previous errors before attempting login
    setLoading(true);
    setError(false);
    setErrorField("");

    try {
      const user = await handleLogin(email, password);
      console.log("Logged in:", user);
      // router.replace("/home");
      setLoading(false);
    } catch (err) {
      const code = err instanceof Error ? err.message : "LOGIN_FAILED";

      // 2. Map every error code directly to the text shown in errorField
      const errorMessages: Record<string, string> = {
        INVALID_EMAIL: "Invalid email",
        INVALID_PASSWORD: "Invalid password",
        USER_NOT_FOUND: "User does not exist",
        WRONG_PASSWORD: "Wrong password",
        TIMEOUT: "Taking too long",
        TOO_MANY_REQUESTS: "Too many attempts, please try again later",
        USER_DISABLED: "This account has been disabled",
        LOGIN_FAILED: "Login failed",
      };

      // 3. Trigger the error state and pass the message into errorField
      setError(true);
      setErrorField(errorMessages[code] || "Login failed");
      setLoading(false);
    }
  };

  /**
   * Handles user registration form validation.
   *
   * Checks whether the username, email, and password fields
   * are empty and validates the email and password formats.
   *
   * If validation fails, displays an error for the relevant field.
   * If validation succeeds, clears existing errors.
   */
  const register = async () => {
    setLoading(true);
    setError(false);
    setErrorField("");

    try {
      const user = await handleRegister(username, email, password);
      console.log("Registered:", user);
      router.replace("/emailVerification");
    } catch (err) {
      const code = err instanceof Error ? err.message : "REGISTER_FAILED";

      const errorMessages: Record<string, string> = {
        INVALID_USERNAME: "Username is required",
        INVALID_EMAIL: "Invalid email",
        INVALID_PASSWORD: "Invalid password",
        WEAK_PASSWORD: "Password is too weak",
        EMAIL_ALREADY_IN_USE: "Email is already registered",
        TIMEOUT: "Taking too long",
        TOO_MANY_REQUESTS: "Too many attempts, please try again later",
        REGISTER_FAILED: "Registration failed",
      };

      setError(true);
      setErrorField(errorMessages[code] || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Toggles between the login and registration forms.
   *
   * Updates the isRegistering state to display the opposite form
   * and resets any existing validation errors.
   */
  const toggleForm = () => {
    // Switch between login and registration modes.
    setLoading(false)
    setIsRegistering((prev) => !prev);

    // Reset validation errors when changing forms.
    setError(false);
    setErrorField("");
  };

  /**
   * Renders the authentication interface.
   *
   * Displays:
   * - ToggleForm: Switches between login and registration.
   * - ClipArt: Shows the illustration for the active form.
   * - LoginForm: Displays the login form when isRegistering is false.
   * - RegisterForm: Displays the registration form when isRegistering is true.
   *
   * KeyboardAvoidingView prevents the keyboard from covering form fields.
   * ScrollView allows the content to scroll on smaller screens.
   */
  return (
    <SafeAreaView className="flex-1 items-center bg-neutral-200 dark:bg-neutral-800 pt-4">
      {/* Authentication form toggle button */}

      {/* <AppleSpinner size={28} color="#8E8E93" /> */}

      <ToggleForm isRegistering={isRegistering} onToggle={toggleForm} />

      {/* Adjusts the layout when the keyboard is displayed */}
      <KeyboardAvoidingView className="flex-1 w-full" behavior="padding">
        {/* Provides scrolling for smaller screens and keyboard visibility */}
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            alignItems: "center",
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Displays the illustration based on the active authentication form */}
          <ClipArt source={isRegistering ? registerClipArt : loginClipArt} />

          {/* Conditionally renders the registration or login form */}
          {isRegistering ? (
            // Registration form with user input, validation, and submit handler.
            <RegisterForm
              username={username}
              email={email}
              password={password}
              setUsername={setUsername}
              setEmail={setEmail}
              setPassword={setPassword}
              onRegister={register}
              error={error}
              errorField={errorField}
              isLoading={loading}
            />
          ) : (
            // Login form with user input, validation, and submit handler.
            <LoginForm
              email={email}
              password={password}
              setEmail={setEmail}
              setPassword={setPassword}
              onLogin={login}
              error={error}
              errorField={errorField}
              isLoading={loading}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
