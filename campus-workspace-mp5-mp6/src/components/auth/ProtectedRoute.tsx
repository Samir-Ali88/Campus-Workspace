import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { loading, isAuthorized, isUnverifiedInstitutionalUser } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
        <p className="text-sm font-medium">Verifying institutional session...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          reason: isUnverifiedInstitutionalUser ? "unverified" : "unauthenticated",
        }}
      />
    );
  }

  return <>{children}</>;
}
