import { Link } from "react-router-dom";
import { FileQuestion, Home, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

export function NotFoundPage() {
  const { isAuthorized } = useAuth();

  return (
    <div className="mx-auto max-w-lg py-12">
      <Card className="text-center">
        <CardHeader className="items-center space-y-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-primary">
            <FileQuestion className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl">404 &mdash; Page Not Found</CardTitle>
          <CardDescription>
            The route you requested does not exist in Campus Workspace.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link to="/">
              <Home className="h-4 w-4" />
              Return Home
            </Link>
          </Button>
          {isAuthorized && (
            <Button asChild variant="outline">
              <Link to="/dashboard">
                <LayoutDashboard className="h-4 w-4" />
                Go to Dashboard
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
