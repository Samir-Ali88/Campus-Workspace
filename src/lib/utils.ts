import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Timestamp } from "firebase/firestore";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimestamp(timestamp: Timestamp | null): string {
  if (!timestamp) {
    return "Just now";
  }

  try {
    const date = timestamp.toDate();
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  } catch {
    return "Just now";
  }
}

export function extractDisplayName(email: string | null | undefined): string {
  if (!email) return "Student";
  const localPart = email.split("@")[0] ?? "Student";
  return localPart
    .replace(/[._-]+/g, " ")
    .replace(/\w/g, (char) => char.toUpperCase());
}
