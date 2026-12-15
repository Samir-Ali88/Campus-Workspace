import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  type Unsubscribe,
  type Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Note, NoteInput } from "@/types/note";

/**
 * Strictly uses the single required Firestore collection: "notes"
 * Required fields per document: title, content, userId, createdAt
 */
const NOTES_COLLECTION = "notes";

function getDb() {
  if (!db) {
    throw new Error(
      "Firestore is not configured. Check your Firebase environment variables."
    );
  }
  return db;
}

export function subscribeToUserNotes(
  userId: string,
  onNotesUpdate: (notes: Note[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const firestore = getDb();
  const notesQuery = query(
    collection(firestore, NOTES_COLLECTION),
    where("userId", "==", userId)
  );

  return onSnapshot(
    notesQuery,
    (snapshot) => {
      const notes: Note[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          title: typeof data.title === "string" ? data.title : "",
          content: typeof data.content === "string" ? data.content : "",
          userId: typeof data.userId === "string" ? data.userId : "",
          createdAt: (data.createdAt as Timestamp | null) ?? null,
        };
      });

      notes.sort((a, b) => {
        const aMs = a.createdAt ? a.createdAt.toMillis() : Date.now();
        const bMs = b.createdAt ? b.createdAt.toMillis() : Date.now();
        return bMs - aMs;
      });

      onNotesUpdate(notes);
    },
    (err) => {
      onError(err);
    }
  );
}

export async function createNote(userId: string, input: NoteInput): Promise<string> {
  const firestore = getDb();
  const docRef = await addDoc(collection(firestore, NOTES_COLLECTION), {
    title: input.title.trim(),
    content: input.content.trim(),
    userId,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateNote(noteId: string, input: NoteInput): Promise<void> {
  const firestore = getDb();
  const noteRef = doc(firestore, NOTES_COLLECTION, noteId);
  await updateDoc(noteRef, {
    title: input.title.trim(),
    content: input.content.trim(),
  });
}

export async function deleteNote(noteId: string): Promise<void> {
  const firestore = getDb();
  const noteRef = doc(firestore, NOTES_COLLECTION, noteId);
  await deleteDoc(noteRef);
}
