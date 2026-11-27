/**
 * @file eventHandlers.js
 * @module services/eventHandlers
 * @description Proviodes the event handler code for events such as login, register, logout, deleteUser, update user etc
 *
 * @requires services/authService
 * @requires utils/validators
 */

import { checkEmailExists, loginUser, logoutUser, registerUser } from "@/sevices/authService";
import * as Validators from "@/utils/validators";
/**
 * Logs in an existing user with email and password.
 *
 * Validates the email and password formats before attempting
 * authentication. Throws descriptive errors for validation,
 * authentication, network, and timeout failures.
 *
 * @async
 * @param {string} email - The user's registered email address.
 * @param {string} password - The user's password.
 * @returns {Promise<Object>} Resolves with the authenticated user object.
 * @throws {Error} Throws when validation or authentication fails.
 */
export const handleLogin = async (email: string, password: string) => {
  // Validate email.
  if (Validators.isEmpty(email) || !Validators.isValidEmail(email)) {
    throw new Error("INVALID_EMAIL");
  }

  // Validate password.
  if (Validators.isEmpty(password) || !Validators.isValidPassword(password)) {
    throw new Error("INVALID_PASSWORD");
  }

  try {
    return await loginUser(email, password);
  } catch (err: any) {
    switch (err.code) {
      case "auth/invalid-credential": {
        const userExists = await checkEmailExists(email);
        console.log(userExists)
        if (userExists) {
          throw new Error("WRONG_PASSWORD");
        }

        throw new Error("USER_NOT_FOUND");
      }

      case "auth/network-request-failed":
      case "auth/timeout":
        throw new Error("TIMEOUT");

      case "auth/too-many-requests":
        throw new Error("TOO_MANY_REQUESTS");

      case "auth/user-disabled":
        throw new Error("USER_DISABLED");

      default:
        throw new Error("LOGIN_FAILED");
    }
  }
};


/**
 * Registers a new user with username, email, and password.
 *
 * Validates all fields before calling the auth service.
 * Throws standardized error codes for validation, Firebase Auth,
 * network, and timeout failures.
 *
 * @async
 * @param {string} username - The user's chosen username.
 * @param {string} email - The user's email address.
 * @param {string} password - The user's password.
 * @returns {Promise<Object>} Resolves with the newly created user object.
 * @throws {Error} Throws when validation or registration fails.
 */
export const handleRegister = async (
  username: string,
  email: string,
  password: string
) => {
  // 1. Validate fields
  if (Validators.isEmpty(username)) {
    throw new Error("INVALID_USERNAME");
  }

  if (Validators.isEmpty(email) || !Validators.isValidEmail(email)) {
    throw new Error("INVALID_EMAIL");
  }

  if (Validators.isEmpty(password) || !Validators.isValidPassword(password)) {
    throw new Error("INVALID_PASSWORD");
  }

  // 2. Attempt registration and map Firebase error codes
  try {
    return await registerUser(username, email, password);
  } catch (err: any) {
    switch (err.code) {
      case "auth/email-already-in-use":
        throw new Error("EMAIL_ALREADY_IN_USE");

      case "auth/invalid-email":
        throw new Error("INVALID_EMAIL");

      case "auth/weak-password":
        throw new Error("WEAK_PASSWORD");

      case "auth/network-request-failed":
      case "auth/timeout":
        throw new Error("TIMEOUT");

      case "auth/too-many-requests":
        throw new Error("TOO_MANY_REQUESTS");

      default:
        throw new Error("REGISTER_FAILED");
    }
  }
};
