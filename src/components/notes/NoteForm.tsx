import { useState, useEffect, type FormEvent } from "react";
import { AlertCircle, Loader2, Save, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  validateNoteInput,
  NOTE_TITLE_MAX_LENGTH,
  NOTE_CONTENT_MAX_LENGTH,
} from "@/lib/validation";
import type { NoteInput } from "@/types/note";

interface NoteFormProps {
  mode: "create" | "edit";
  initialTitle?: string;
  initialContent?: string;
  isSubmitting?: boolean;
  onSubmit: (data: NoteInput) => Promise<void>;
  onCancel?: () => void;
}

export function NoteForm({
  mode,
  initialTitle = "",
  initialContent = "",
  isSubmitting = false,
  onSubmit,
  onCancel,
}: NoteFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setTitle(initialTitle);
    setContent(initialContent);
    setValidationError(null);
  }, [initialTitle, initialContent]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const error = validateNoteInput(title, content);
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError(null);
    await onSubmit({ title: title.trim(), content: content.trim() });

    if (mode === "create") {
      setTitle("");
      setContent("");
    }
  };

  const titleFieldId = mode === "create" ? "create-note-title" : "edit-note-title";
  const contentFieldId =
    mode === "create" ? "create-note-content" : "edit-note-content";

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {validationError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{validationError}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor={titleFieldId}>Note Title</Label>
          <span className="text-xs text-muted-foreground">
            {title.length}/{NOTE_TITLE_MAX_LENGTH}
          </span>
        </div>
        <Input
          id={titleFieldId}
          type="text"
          placeholder="e.g., CSE-2340 Week 13 Lecture Summary"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={NOTE_TITLE_MAX_LENGTH}
          disabled={isSubmitting}
          required
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor={contentFieldId}>Note Content</Label>
          <span className="text-xs text-muted-foreground">
            {content.length}/{NOTE_CONTENT_MAX_LENGTH}
          </span>
        </div>
        <Textarea
          id={contentFieldId}
          placeholder="Write your lecture notes, lab reminders, or assignment checklist..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={NOTE_CONTENT_MAX_LENGTH}
          rows={mode === "edit" ? 6 : 4}
          disabled={isSubmitting}
          required
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {mode === "create" ? "Saving Note..." : "Updating Note..."}
            </>
          ) : mode === "create" ? (
            <>
              <Plus className="h-4 w-4" />
              Add Note
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
