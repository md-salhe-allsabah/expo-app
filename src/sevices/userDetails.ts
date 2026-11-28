import { Auth, signOut } from "firebase/auth";

/**
 * Retrieves the currently authenticated user's display name.
 *
 * @param auth - The initialized Firebase Auth instance.
 * @returns The user's display name, or `"No name set"` if unavailable or signed out.
 *
 * @example
 * const name = getUserName(auth);
 */
export const getUserName = (auth: Auth): string => {
  return auth.currentUser?.displayName ?? "No name set";
};

/**
 * Retrieves the currently authenticated user's email address.
 *
 * @param auth - The initialized Firebase Auth instance.
 * @returns The user's email address, or `"No email available"` if unavailable or signed out.
 *
 * @example
 * const email = getUserEmail(auth);
 */
export const getUserEmail = (auth: Auth): string => {
  return auth.currentUser?.email ?? "No email available";
};

/**
 * Checks whether the currently authenticated user's email address has been verified.
 *
 * @param auth - The initialized Firebase Auth instance.
 * @returns `true` if the user's email is verified; otherwise `false`.
 *
 * @example
 * if (!isEmailVerified(auth)) {
 *   // Prompt user to verify email
 * }
 */
export const isEmailVerified = (auth: Auth): boolean => {
  return auth.currentUser?.emailVerified ?? false;
};

/**
 * Retrieves the timestamp of the user's most recent sign-in.
 *
 * @param auth - The initialized Firebase Auth instance.
 * @returns A UTC date string (e.g., `"Sat, 28 Nov 2026 19:20:00 GMT"`), or `null` if no user is signed in.
 *
 * @example
 * const lastSeen = lastLogin(auth);
 */
export const lastLogin = (auth: Auth): string | null => {
  return auth.currentUser?.metadata.lastSignInTime ?? null;
};

/**
 * Signs out the currently authenticated user from Firebase.
 * Handles the asynchronous operation and error logging internally so callers
 * do not need to `await` or wrap calls in `try/catch`.
 *
 * @param auth - The initialized Firebase Auth instance.
 * @returns `void`
 *
 * @example
 * <Pressable onPress={() => logout(auth)}>
 */
export const logout = (auth: Auth): void => {
  void (async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Failed to sign out:", error);
    }
  })();
};
