import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Cloud,
  LayoutGrid,
  ArrowRight,
  LogIn,
  UserPlus,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Institutional Access Control",
    description:
      "Restricted strictly to verified @ac.bd institutional accounts (such as student@iiuc.ac.bd) with mandatory email verification.",
  },
  {
    icon: Cloud,
    title: "Private Cloud Notes",
    description:
      "Create, edit, search, and remove study notes synced in real time via Cloud Firestore, scoped exclusively to your UID.",
  },
  {
    icon: LayoutGrid,
    title: "Responsive Campus Interface",
    description:
      "Built as a fast React SPA with ShadCN/ui components for clean, distraction-free reading on both desktop and mobile devices.",
  },
];

export function HomePage() {
  const { isAuthorized } = useAuth();

  return (
    <div className="space-y-12">
      <section className="rounded-xl border bg-card p-8 shadow-sm sm:p-12">
        <div className="max-w-3xl space-y-5">
          <Badge variant="secondary">IIUC Department of CSE &middot; CSE-2340</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            A Private Cloud Workspace for Institutional Study Notes
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            Campus Workspace extends the Secure Login Portal and Notes platform into a focused
            academic environment. Sign in with your verified{" "}
            <span className="font-semibold text-foreground">@ac.bd</span> university email to
            manage personal lecture summaries, lab notes, and course reminders securely.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {isAuthorized ? (
              <>
                <Button asChild size="lg">
                  <Link to="/dashboard">
                    Open Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/notes">Go to My Notes</Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild size="lg">
                  <Link to="/login">
                    <LogIn className="h-4 w-4" />
                    Sign In to Workspace
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/register">
                    <UserPlus className="h-4 w-4" />
                    Create Institutional Account
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="features-heading" className="space-y-5">
        <div className="space-y-1">
          <h2 id="features-heading" className="text-xl font-semibold tracking-tight">
            Built for Academic Reliability
          </h2>
          <p className="text-sm text-muted-foreground">
            Designed around institutional authentication, data isolation, and responsive usability.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title}>
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{feature.title}</CardTitle>
                  <CardDescription className="leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border bg-muted/40 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-foreground">
              Eligibility &amp; Security Policy
            </h2>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                Accepted email domain: <code className="font-mono text-xs text-foreground">@ac.bd</code> (including institutional subdomains like <code className="font-mono text-xs text-foreground">student@iiuc.ac.bd</code>).
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                Email verification is required before entering Dashboard or My Notes.
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                Firestore Security Rules enforce verified identity and strict UID ownership on every read and write.
              </li>
            </ul>
          </div>
          <CardContent className="p-0">
            <Button asChild variant="secondary">
              <Link to={isAuthorized ? "/notes" : "/register"}>
                {isAuthorized ? "Manage Notes" : "Get Started"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </div>
      </section>
    </div>
  );
}
