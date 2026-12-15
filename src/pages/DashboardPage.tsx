import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  ShieldCheck,
  Clock,
  ArrowRight,
  Plus,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { SummaryCard } from "@/components/common/SummaryCard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { subscribeToUserNotes } from "@/services/notesService";
import { extractDisplayName, formatTimestamp } from "@/lib/utils";
import type { Note } from "@/types/note";

export function DashboardPage() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.uid) return;
    setLoadingNotes(true);
    setError(null);

    const unsubscribe = subscribeToUserNotes(
      user.uid,
      (fetchedNotes) => {
        setNotes(fetchedNotes);
        setLoadingNotes(false);
      },
      (err) => {
        setError(err.message || "Unable to load workspace summary from Firestore.");
        setLoadingNotes(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const displayName = extractDisplayName(user?.email);
  const latestNote = notes[0] ?? null;
  const recentNotes = notes.slice(0, 3);

  return (
    <div className="space-y-8">
      <PageHeader
        badge="Private Workspace"
        title={`Welcome back, ${displayName}`}
        description={`Signed in as ${user?.email}. Review your personal cloud notes overview and continue organizing your coursework.`}
        action={
          <Button asChild>
            <Link to="/notes">
              <Plus className="h-4 w-4" />
              Manage My Notes
            </Link>
          </Button>
        }
      />

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          title="Total Personal Notes"
          value={loadingNotes ? "..." : notes.length}
          description="Stored privately under your institutional UID"
          icon={FileText}
          tone="accent"
        />
        <SummaryCard
          title="Verification Status"
          value="Verified @ac.bd"
          description={user?.email ?? "Institutional email active"}
          icon={ShieldCheck}
          tone="success"
        />
        <SummaryCard
          title="Most Recent Note"
          value={loadingNotes ? "..." : latestNote ? formatTimestamp(latestNote.createdAt) : "No notes yet"}
          description={latestNote ? latestNote.title : "Create your first note in My Notes"}
          icon={Clock}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Recent Notes</CardTitle>
            <CardDescription>
              Quick preview of your latest entries from the Cloud Firestore{" "}
              <code className="font-mono text-xs">notes</code> collection.
            </CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/notes">
              View All Notes
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>

        <CardContent>
          {loadingNotes ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              Loading your notes...
            </div>
          ) : recentNotes.length === 0 ? (
            <div className="rounded-lg border border-dashed bg-muted/30 px-6 py-10 text-center">
              <p className="text-sm font-medium text-foreground">
                Your workspace does not have any notes yet.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Head over to My Notes to add your first lecture note or study checklist.
              </p>
              <Button asChild size="sm" className="mt-4">
                <Link to="/notes">
                  <Plus className="h-4 w-4" />
                  Create First Note
                </Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y rounded-lg border">
              {recentNotes.map((note) => (
                <div
                  key={note.id}
                  className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <h4 className="truncate text-sm font-semibold text-foreground">
                      {note.title}
                    </h4>
                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      {note.content}
                    </p>
                  </div>
                  <Badge variant="outline" className="w-fit shrink-0 text-[11px]">
                    {formatTimestamp(note.createdAt)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
