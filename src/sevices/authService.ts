import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

/**
 * Saves the verified user to the Firestore `users` collection if they don't exist yet.
 */
export const createUserProfileIfNotExists = async (user: User): Promise<void> => {
  const userRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      username: user.displayName || "",
      email: user.email?.toLowerCase() || "",
      emailVerified: true,
      createdAt: serverTimestamp(),
    });
  }
};

/**
 * Logs in an existing user using their email and password.
 * Blocks login if email is not verified; creates Firestore profile once verified.
 */
export const loginUser = async (
  email: string,
  password: string,
): Promise<User> => {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password,
  );

  const user = userCredential.user;
  await user.reload();

  if (!user.emailVerified) {
    // Throw a coded error so handleLogin can catch it cleanly
    const error: any = new Error("Email not verified");
    error.code = "auth/email-not-verified";
    throw error;
  }

  // Ensures the user is in Firestore once verified
  await createUserProfileIfNotExists(user);

  return user;
};

/**
 * Registers a new user using email and password.
 * Updates the profile and sends a verification email (does NOT write to Firestore yet).
 */
export const registerUser = async (
  username: string,
  email: string,
  password: string,
): Promise<User> => {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password,
  );
  const user = userCredential.user;

  await updateProfile(user, { displayName: username.trim() });

  try {
    await sendEmailVerification(user);
    console.log("Verification email triggered for:", user.email);
  } catch (emailError) {
    console.error("Failed to send verification email:", emailError);
    throw emailError;
  }

  return user;
};

/**
 * Checks if the currently signed-in user has verified their email,
 * and saves them to Firestore if verified.
 */
export const verifyAndSyncUser = async (): Promise<boolean> => {
  const user = auth.currentUser;
  if (!user) throw new Error("No authenticated user found.");

  await user.reload();

  if (auth.currentUser?.emailVerified) {
    await createUserProfileIfNotExists(auth.currentUser);
    return true;
  }

  return false;
};

/**
 * Resends the verification email to the currently signed-in user.
 */
export const resendVerificationEmail = async (): Promise<void> => {
  if (!auth.currentUser) {
    throw new Error("No authenticated user found.");
  }
  await sendEmailVerification(auth.currentUser);
};

/**
 * Logs out the currently authenticated user.
 */
export const logoutUser = async (): Promise<void> => {
  await signOut(auth);
};

/**
 * Checks whether an account with the given email already exists in the Firestore `users` collection.
 */
export const checkEmailExists = async (email: string): Promise<boolean> => {
  try {
    const q = query(
      collection(db, "users"),
      where("email", "==", email.trim().toLowerCase()),
      limit(1),
    );
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (error) {
    console.error("checkEmailExists failed:", error);
    return false;
  }
};
