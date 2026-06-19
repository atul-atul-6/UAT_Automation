import CryptoJS from "crypto-js";

const ENCRYPTION_KEY = process.env.APP_SECRET || "uat-testing-system-secret-key-2024";

/**
 * Encrypt sensitive data using AES encryption
 * Used for storing website credentials securely
 */
export function encrypt(text: string | null | undefined): string | null {
  if (!text) return null;
  try {
    const encrypted = CryptoJS.AES.encrypt(text, ENCRYPTION_KEY);
    return encrypted.toString();
  } catch (error) {
    console.error("Encryption error:", error);
    throw new Error("Failed to encrypt data");
  }
}

/**
 * Decrypt encrypted data
 * Used when retrieving website credentials for test execution
 */
export function decrypt(encryptedText: string | null | undefined): string | null {
  if (!encryptedText) return null;
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedText, ENCRYPTION_KEY);
    return decrypted.toString(CryptoJS.enc.Utf8) || null;
  } catch (error) {
    console.error("Decryption error:", error);
    return null;
  }
}

/**
 * Hash sensitive data using SHA-256 (one-way)
 * Used for logging or comparing without storing raw values
 */
export function hash(text: string): string {
  return CryptoJS.SHA256(text).toString();
}

/**
 * Generate a secure random token
 */
export function generateToken(length: number = 32): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
