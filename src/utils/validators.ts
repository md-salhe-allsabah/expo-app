/**
 * Checks whether a string is non-empty after trimming whitespace.
 */
export const isNonEmpty = (value: string): boolean => {
  return value.trim().length > 0;
};

/**
 * Checks whether a string is empty after trimming whitespace.
 */
export const isEmpty = (value: string): boolean => {
  return !(value.trim().length > 0);
};

/**
 * Validates standard email format (e.g., user@domain.com).
 */
export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

/**
 * Checks if password meets minimum length requirement.
 * @param minLength Defaults to 6 characters
 */
export const isValidPassword = (password: string, minLength = 6): boolean => {
  return password.trim().length >= minLength;
};

/**
 * Validates a 10-digit Indian/standard mobile number (ignores spaces/dashes).
 */
export const isValidPhone = (phone: string): boolean => {
  const digitsOnly = phone.replace(/[\s\-+()]/g, "");
  return /^\d{10,13}$/.test(digitsOnly);
};
