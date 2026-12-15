import type { Timestamp } from "firebase/firestore";

/**
 * Exact Firestore document schema for the single 'notes' collection.
 */
export interface NoteDocument {
  title: string;
  content: string;
  userId: string;
  createdAt: Timestamp | null;
}

export interface Note extends NoteDocument {
  id: string;
}

export interface NoteInput {
  title: string;
  content: string;
}
