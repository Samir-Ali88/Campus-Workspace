import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogIn,
  MailWarning,
  RefreshCw,
  Send,
} from "lucide-react";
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
import { validateEmailInput, getAuthErrorMessage } from "@/lib/validation";

interface RedirectState {
  from?: string;
  reason?: "unauthenticated" | "unverified";
}

export function LoginPage() {
  const {
    user,
    isAuthorized,
    isUnverifiedInstitutionalUser,
    loginWithEmail,
    loginWithGoogle,
    resendVerificationEmail,
    refreshVerificationStatus,
    logout,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const redirectState = (location.state as RedirectState | null) ?? null;
  const destination =
    redirectState?.from && redirectState.from !== "/login"
      ? redirectState.from
      : "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  if (isAuthorized) {
    return <Navigate to={destination} replace />;
  }

  const activeUnverifiedEmail =
    unverifiedEmail ?? (isUnverifiedInstitutionalUser ? user?.email ?? null : null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    const emailErr = validateEmailInput(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setSubmitting(true);
      const result = await loginWithEmail(email, password);
      if (result.status === "unverified") {
        setUnverifiedEmail(result.email);
        return;
      }
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfoMessage(null);
    try {
      setGoogleSubmitting(true);
      const result = await loginWithGoogle();
      if (result.status === "unverified") {
        setUnverifiedEmail(result.email);
        return;
      }
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setError(null);
    setInfoMessage(null);
    try {
      setResending(true);
      await resendVerificationEmail();
      setInfoMessage("A new verification email has been sent. Check your inbox or spam folder.");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  const handleCheckVerification = async () => {
    setError(null);
    setInfoMessage(null);
    try {
      setCheckingVerification(true);
      const verified = await refreshVerificationStatus();
      if (verified) {
        navigate(destination, { replace: true });
      } else {
        setError("Your email is still not verified. Please click the verification link in your email first.");
      }
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setCheckingVerification(false);
    }
  };

  const handleCancelUnverifiedSession = async () => {
    await logout();
    setUnverifiedEmail(null);
    setInfoMessage(null);
    setError(null);
  };

  return (
    <div className="mx-auto max-w-md py-4">
      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Sign In</CardTitle>
          <CardDescription>
            Access your private Campus Workspace using a verified institutional{" "}
            <code className="font-mono text-xs">@ac.bd</code> email.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {redirectState?.reason === "unauthenticated" && !error && !activeUnverifiedEmail && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please sign in with a verified institutional account to access{" "}
                <code className="font-mono text-xs">{redirectState.from}</code>.
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Sign-In Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {infoMessage && (
            <Alert variant="success">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>{infoMessage}</AlertDescription>
            </Alert>
          )}

          {activeUnverifiedEmail ? (
            <div className="space-y-4">
              <Alert variant="warning">
                <MailWarning className="h-4 w-4" />
                <AlertTitle>Email Verification Required</AlertTitle>
                <AlertDescription>
                  Your account (<strong>{activeUnverifiedEmail}</strong>) is not verified yet. Only
                  users with verified institutional emails can enter the workspace.
                </AlertDescription>
              </Alert>

              <div className="flex flex-col gap-2">
                <Button onClick={handleCheckVerification} disabled={checkingVerification}>
                  {checkingVerification ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  I&apos;ve Verified &mdash; Continue to Workspace
                </Button>
                <Button
                  variant="outline"
                  onClick={handleResendVerification}
                  disabled={resending}
                >
                  {resending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Resend Verification Email
                </Button>
                <Button variant="ghost" size="sm" onClick={handleCancelUnverifiedSession}>
                  Use a different account
                </Button>
              </div>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="space-y-2">
                  <Label htmlFor="login-email">Institutional Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="student@iiuc.ac.bd"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={submitting || googleSubmitting}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <Input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={submitting || googleSubmitting}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={submitting || googleSubmitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" />
                      Sign In with Email
                    </>
                  )}
                </Button>
              </form>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleGoogleSignIn}
                disabled={submitting || googleSubmitting}
              >
                {googleSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Connecting Google...
                  </>
                ) : (
                  "Continue with Institutional Google (@ac.bd)"
                )}
              </Button>
            </>
          )}
        </CardContent>

        <CardFooter className="justify-center border-t pt-4 text-sm text-muted-foreground">
          New to Campus Workspace?&nbsp;
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
