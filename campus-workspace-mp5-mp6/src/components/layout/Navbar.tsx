import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  FileText,
  LogOut,
  Menu,
  X,
  Home,
  LogIn,
  UserPlus,
  MailCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { user, isAuthorized, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      await logout();
      setMobileMenuOpen(false);
      navigate("/login", { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
      isActive
        ? "bg-primary text-primary-foreground shadow-sm"
        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
    );

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link
          to={isAuthorized ? "/dashboard" : "/"}
          className="flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-90"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold leading-tight tracking-tight sm:text-base">
              Campus Workspace
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              IIUC CSE Portal
            </span>
          </div>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1.5 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            <Home className="h-4 w-4" />
            Home
          </NavLink>

          {isAuthorized ? (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </NavLink>
              <NavLink to="/notes" className={navLinkClass}>
                <FileText className="h-4 w-4" />
                My Notes
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                <LogIn className="h-4 w-4" />
                Sign In
              </NavLink>
              <NavLink to="/register" className={navLinkClass}>
                <UserPlus className="h-4 w-4" />
                Register
              </NavLink>
            </>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthorized && user?.email ? (
            <>
              <div className="flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-1.5">
                <MailCheck className="h-4 w-4 text-emerald-700" />
                <span
                  className="max-w-[210px] truncate text-xs font-medium text-foreground"
                  title={user.email}
                >
                  {user.email}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                disabled={signingOut}
              >
                <LogOut className="h-4 w-4" />
                {signingOut ? "Signing out..." : "Sign Out"}
              </Button>
            </>
          ) : (
            <Badge variant="outline" className="hidden lg:inline-flex">
              @ac.bd Verified Access
            </Badge>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t bg-background px-4 pb-4 pt-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              <Home className="h-4 w-4" />
              Home
            </NavLink>

            {isAuthorized ? (
              <>
                <NavLink to="/dashboard" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </NavLink>
                <NavLink to="/notes" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
                  <FileText className="h-4 w-4" />
                  My Notes
                </NavLink>

                <div className="mt-3 flex flex-col gap-2 border-t pt-3">
                  <div className="flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2">
                    <MailCheck className="h-4 w-4 shrink-0 text-emerald-700" />
                    <span className="truncate text-xs font-medium text-foreground">
                      {user?.email}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-center"
                    onClick={handleSignOut}
                    disabled={signingOut}
                  >
                    <LogOut className="h-4 w-4" />
                    {signingOut ? "Signing out..." : "Sign Out"}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
                  <LogIn className="h-4 w-4" />
                  Sign In
                </NavLink>
                <NavLink to="/register" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
                  <UserPlus className="h-4 w-4" />
                  Register
                </NavLink>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
