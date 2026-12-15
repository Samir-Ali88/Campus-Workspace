import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2, MailCheck, UserPlus } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/context/AuthContext";
import {
  validateEmailInput,
  validateRegistrationPassword,
  getAuthErrorMessage,
  normalizeEmail,
} from "@/lib/validation";

export function RegisterPage() {
  const { isAuthorized, registerWithEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  if (isAuthorized) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const emailErr = validateEmailInput(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    const passwordErr = validateRegistrationPassword(password, confirmPassword);
    if (passwordErr) {
      setError(passwordErr);
      return;
    }

    try {
      setSubmitting(true);
      await registerWithEmail(email, password);
      setRegisteredEmail(normalizeEmail(email));
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-4">
      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Create Institutional Account</CardTitle>
          <CardDescription>
            Register using your university <code className="font-mono text-xs">@ac.bd</code> email
            address. Email verification is required before signing in.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Registration Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {registeredEmail ? (
            <div className="space-y-4">
              <Alert variant="success">
                <MailCheck className="h-4 w-4" />
                <AlertTitle>Verification Email Sent</AlertTitle>
                <AlertDescription>
                  We sent a verification link to <strong>{registeredEmail}</strong>. Please open
                  your institutional inbox (or spam folder), click the link, and then sign in to
                  access your Campus Workspace.
                </AlertDescription>
              </Alert>

              <Button asChild className="w-full">
                <Link to="/login">
                  <CheckCircle2 className="h-4 w-4" />
                  Proceed to Sign In
                </Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="register-email">Institutional Email</Label>
                <Input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="student@iiuc.ac.bd"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Must end in <code className="font-mono">@ac.bd</code> or an institutional subdomain like <code className="font-mono">@iiuc.ac.bd</code>.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-password">Password</Label>
                <Input
                  id="register-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-confirm-password">Confirm Password</Label>
                <Input
                  id="register-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    Register &amp; Send Verification Email
                  </>
                )}
              </Button>
            </form>
          )}
        </CardContent>

        <CardFooter className="justify-center border-t pt-4 text-sm text-muted-foreground">
          Already have an institutional account?&nbsp;
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
