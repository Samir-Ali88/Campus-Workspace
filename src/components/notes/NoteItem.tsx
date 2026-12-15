import { Calendar, Pencil, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatTimestamp } from "@/lib/utils";
import type { Note } from "@/types/note";

interface NoteItemProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
}

export function NoteItem({ note, onEdit, onDelete }: NoteItemProps) {
  return (
    <Card className="flex h-full flex-col justify-between transition-shadow hover:shadow-md">
      <div>
        <CardHeader className="pb-3">
          <CardTitle className="line-clamp-2 text-base font-semibold text-foreground">
            {note.title}
          </CardTitle>
          <div className="flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>{formatTimestamp(note.createdAt)}</span>
          </div>
        </CardHeader>
        <CardContent className="pb-4">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
            {note.content}
          </p>
        </CardContent>
      </div>

      <CardFooter className="flex items-center justify-end gap-2 border-t bg-muted/20 px-6 py-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onEdit(note)}
          aria-label={`Edit note ${note.title}`}
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={() => onDelete(note)}
          aria-label={`Delete note ${note.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
