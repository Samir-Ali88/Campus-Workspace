import { Outlet } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/context/AuthContext";

export function AppLayout() {
  const { isConfigured } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      {!isConfigured && (
        <div className="container pt-4">
          <Alert variant="warning">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Firebase Configuration Required</AlertTitle>
            <AlertDescription>
              Copy <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">.env.example</code>{" "}
              to <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">.env</code> and add your
              Firebase Web SDK keys to enable institutional authentication and Cloud Firestore notes.
            </AlertDescription>
          </Alert>
        </div>
      )}

      <main className="container flex-1 py-8">
        <Outlet />
      </main>

      <footer className="border-t bg-card/70 py-5">
        <div className="container flex flex-col items-center justify-between gap-2 text-xs text-muted-foreground sm:flex-row">
          <p>
            Campus Workspace &middot; Department of Computer Science &amp; Engineering, IIUC
          </p>
          <p>CSE-2340 Software Development I &middot; Secured by Institutional Auth &amp; Firestore</p>
        </div>
      </footer>
    </div>
  );
}
