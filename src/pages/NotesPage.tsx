import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Search,
  StickyNote,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { NoteForm } from "@/components/notes/NoteForm";
import { NoteItem } from "@/components/notes/NoteItem";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";
import {
  subscribeToUserNotes,
  createNote,
  updateNote,
  deleteNote,
} from "@/services/notesService";
import type { Note, NoteInput } from "@/types/note";

export function NotesPage() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [updating, setUpdating] = useState(false);
  const [deletingNote, setDeletingNote] = useState<Note | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "destructive";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!user?.uid) return;
    setLoading(true);

    const unsubscribe = subscribeToUserNotes(
      user.uid,
      (fetchedNotes) => {
        setNotes(fetchedNotes);
        setLoading(false);
      },
      (err) => {
        setFeedback({
          type: "destructive",
          message: err.message || "Failed to load notes. Verify your Firestore rules and session.",
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return notes;
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query)
    );
  }, [notes, searchQuery]);

  const handleCreateNote = async (input: NoteInput) => {
    if (!user?.uid) return;
    setFeedback(null);
    try {
      setCreating(true);
      await createNote(user.uid, input);
      setFeedback({ type: "success", message: "Note added to your private workspace." });
    } catch (err) {
      setFeedback({
        type: "destructive",
        message: err instanceof Error ? err.message : "Could not create note.",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateNote = async (input: NoteInput) => {
    if (!editingNote) return;
    setFeedback(null);
    try {
      setUpdating(true);
      await updateNote(editingNote.id, input);
      setEditingNote(null);
      setFeedback({ type: "success", message: "Note updated successfully." });
    } catch (err) {
      setFeedback({
        type: "destructive",
        message: err instanceof Error ? err.message : "Could not update note.",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingNote) return;
    setFeedback(null);
    try {
      setDeleting(true);
      await deleteNote(deletingNote.id);
      setDeletingNote(null);
      setFeedback({ type: "success", message: "Note removed permanently." });
    } catch (err) {
      setFeedback({
        type: "destructive",
        message: err instanceof Error ? err.message : "Could not delete note.",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        badge="Cloud Firestore"
        title="My Notes"
        description="Add, search, edit, and remove personal study notes. Only your verified account can read or modify these entries."
        action={
          <Badge variant="outline" className="px-3 py-1 text-sm">
            {notes.length} {notes.length === 1 ? "Note" : "Notes"}
          </Badge>
        }
      />

      {feedback && (
        <Alert variant={feedback.type}>
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle>Create a New Note</CardTitle>
              <CardDescription>
                Saved to the <code className="font-mono text-xs">notes</code> collection with your
                UID and server timestamp.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <NoteForm mode="create" isSubmitting={creating} onSubmit={handleCreateNote} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-8">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search notes by title or content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              aria-label="Search personal notes"
            />
          </div>

          {loading ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-lg border bg-card text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p className="text-sm">Syncing notes from Cloud Firestore...</p>
            </div>
          ) : filteredNotes.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-14 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                  <StickyNote className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  {notes.length === 0 ? "No notes yet" : "No matching notes found"}
                </h3>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  {notes.length === 0
                    ? "Use the form on the left to save your first personal academic note."
                    : "Try clearing or adjusting your search query."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredNotes.map((note) => (
                <NoteItem
                  key={note.id}
                  note={note}
                  onEdit={setEditingNote}
                  onDelete={setDeletingNote}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={Boolean(editingNote)} onOpenChange={(open) => !open && setEditingNote(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Note</DialogTitle>
            <DialogDescription>
              Update the title or content of your note. Ownership and original creation timestamp
              are preserved.
            </DialogDescription>
          </DialogHeader>
          {editingNote && (
            <NoteForm
              mode="edit"
              initialTitle={editingNote.title}
              initialContent={editingNote.content}
              isSubmitting={updating}
              onSubmit={handleUpdateNote}
              onCancel={() => setEditingNote(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deletingNote)}
        onOpenChange={(open) => !open && !deleting && setDeletingNote(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Note</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-foreground">&ldquo;{deletingNote?.title}&rdquo;</span>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingNote(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Permanently"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
