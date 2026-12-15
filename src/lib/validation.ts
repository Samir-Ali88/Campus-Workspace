import { FirebaseError } from "firebase/app";

/**
 * Accepts exact @ac.bd and institutional subdomains such as student@iiuc.ac.bd.
 * Mirrors the RE2 regex enforced in firestore.rules.
 */
const INSTITUTIONAL_EMAIL_REGEX = /^[^@\s]+@([a-z0-9-]+\.)*ac\.bd$/i;

export const NOTE_TITLE_MAX_LENGTH = 200;
export const NOTE_CONTENT_MAX_LENGTH = 10000;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isInstitutionalEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return INSTITUTIONAL_EMAIL_REGEX.test(normalizeEmail(email));
}

export function validateEmailInput(email: string): string | null {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    return "Please enter your institutional email address.";
  }
  if (!isInstitutionalEmail(normalized)) {
    return "Only institutional @ac.bd email addresses (e.g., student@iiuc.ac.bd) are permitted.";
  }
  return null;
}

export function validateRegistrationPassword(
  password: string,
  confirmPassword: string
): string | null {
  if (password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }
  return null;
}

export function validateNoteInput(title: string, content: string): string | null {
  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();

  if (!trimmedTitle) {
    return "Please provide a title for your note.";
  }
  if (trimmedTitle.length > NOTE_TITLE_MAX_LENGTH) {
    return `Note title cannot exceed ${NOTE_TITLE_MAX_LENGTH} characters.`;
  }
  if (!trimmedContent) {
    return "Please enter content for your note.";
  }
  if (trimmedContent.length > NOTE_CONTENT_MAX_LENGTH) {
    return `Note content cannot exceed ${NOTE_CONTENT_MAX_LENGTH} characters.`;
  }
  return null;
}

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/invalid-email":
        return "The email address format is invalid.";
      case "auth/user-disabled":
        return "This institutional account has been disabled.";
      case "auth/user-not-found":
      case "auth/wrong-password":
      case "auth/invalid-credential":
        return "Invalid email or password. Please verify your credentials and try again.";
      case "auth/email-already-in-use":
        return "An account with this institutional email already exists. Try signing in instead.";
      case "auth/weak-password":
        return "Password is too weak. Please choose at least 6 characters.";
      case "auth/too-many-requests":
        return "Too many attempts. Please wait a few minutes before trying again.";
      case "auth/network-request-failed":
        return "Network error. Please check your internet connection and try again.";
      case "auth/popup-closed-by-user":
        return "Google sign-in popup was closed before completion.";
      case "auth/popup-blocked":
        return "Sign-in popup was blocked by your browser. Please allow popups and retry.";
      case "auth/operation-not-allowed":
        return "This sign-in method is not enabled in Firebase Authentication settings.";
      default:
        return error.message || "Authentication failed. Please try again.";
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred. Please try again.";
}
