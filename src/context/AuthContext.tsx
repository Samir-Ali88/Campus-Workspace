import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  type User,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import {
  isInstitutionalEmail,
  normalizeEmail,
  validateEmailInput,
} from "@/lib/validation";

export type LoginResult =
  | { status: "success" }
  | { status: "unverified"; email: string };

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthorized: boolean;
  isUnverifiedInstitutionalUser: boolean;
  isConfigured: boolean;
  registerWithEmail: (email: string, password: string) => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<LoginResult>;
  loginWithGoogle: () => Promise<LoginResult>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function ensureFirebaseAuth() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error(
      "Firebase is not configured. Copy .env.example to .env and add your Firebase Web SDK credentials."
    );
  }
  return auth;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const firebaseAuth = auth;
    if (!isFirebaseConfigured || !firebaseAuth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      if (firebaseUser && !isInstitutionalEmail(firebaseUser.email)) {
        await signOut(firebaseAuth);
        setUser(null);
        setIsEmailVerified(false);
        setLoading(false);
        return;
      }

      setUser(firebaseUser);
      setIsEmailVerified(Boolean(firebaseUser?.emailVerified));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const registerWithEmail = useCallback(async (email: string, password: string) => {
    const firebaseAuth = ensureFirebaseAuth();
    const emailError = validateEmailInput(email);
    if (emailError) {
      throw new Error(emailError);
    }

    const normalized = normalizeEmail(email);
    const credential = await createUserWithEmailAndPassword(
      firebaseAuth,
      normalized,
      password
    );

    await sendEmailVerification(credential.user);
    await signOut(firebaseAuth);
    setUser(null);
    setIsEmailVerified(false);
  }, []);

  const loginWithEmail = useCallback(
    async (email: string, password: string): Promise<LoginResult> => {
      const firebaseAuth = ensureFirebaseAuth();
      const emailError = validateEmailInput(email);
      if (emailError) {
        throw new Error(emailError);
      }

      const normalized = normalizeEmail(email);
      const credential = await signInWithEmailAndPassword(
        firebaseAuth,
        normalized,
        password
      );

      if (!isInstitutionalEmail(credential.user.email)) {
        await signOut(firebaseAuth);
        setUser(null);
        setIsEmailVerified(false);
        throw new Error(
          "Access denied. Only institutional @ac.bd email addresses are permitted."
        );
      }

      await credential.user.reload();
      await credential.user.getIdToken(true);
      const refreshedUser = firebaseAuth.currentUser;
      const verified = Boolean(refreshedUser?.emailVerified);
      setUser(refreshedUser);
      setIsEmailVerified(verified);

      if (!verified) {
        return {
          status: "unverified",
          email: refreshedUser?.email ?? normalized,
        };
      }

      return { status: "success" };
    },
    []
  );

  const loginWithGoogle = useCallback(async (): Promise<LoginResult> => {
    const firebaseAuth = ensureFirebaseAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    const credential = await signInWithPopup(firebaseAuth, provider);
    const signedInUser = credential.user;

    if (!isInstitutionalEmail(signedInUser.email)) {
      await signOut(firebaseAuth);
      setUser(null);
      setIsEmailVerified(false);
      throw new Error(
        "Google sign-in requires a verified institutional @ac.bd account (e.g., student@iiuc.ac.bd)."
      );
    }

    await signedInUser.reload();
    await signedInUser.getIdToken(true);
    const refreshedUser = firebaseAuth.currentUser;
    const verified = Boolean(refreshedUser?.emailVerified);
    setUser(refreshedUser);
    setIsEmailVerified(verified);

    if (!verified) {
      await sendEmailVerification(signedInUser);
      return {
        status: "unverified",
        email: signedInUser.email ?? "",
      };
    }

    return { status: "success" };
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    const firebaseAuth = ensureFirebaseAuth();
    const currentUser = firebaseAuth.currentUser;
    if (!currentUser) {
      throw new Error("Please sign in first to resend your verification email.");
    }
    await sendEmailVerification(currentUser);
  }, []);

  const refreshVerificationStatus = useCallback(async (): Promise<boolean> => {
    const firebaseAuth = ensureFirebaseAuth();
    const currentUser = firebaseAuth.currentUser;
    if (!currentUser) {
      return false;
    }

    await currentUser.reload();
    await currentUser.getIdToken(true);
    const updatedUser = firebaseAuth.currentUser;
    const verified = Boolean(
      updatedUser?.emailVerified && isInstitutionalEmail(updatedUser.email)
    );
    setUser(updatedUser);
    setIsEmailVerified(verified);
    return verified;
  }, []);

  const logout = useCallback(async () => {
    if (!auth) {
      setUser(null);
      setIsEmailVerified(false);
      return;
    }
    await signOut(auth);
    setUser(null);
    setIsEmailVerified(false);
  }, []);

  const isAuthorized = Boolean(
    user && isEmailVerified && isInstitutionalEmail(user.email)
  );

  const isUnverifiedInstitutionalUser = Boolean(
    user && !isEmailVerified && isInstitutionalEmail(user.email)
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthorized,
        isUnverifiedInstitutionalUser,
        isConfigured: isFirebaseConfigured,
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
        resendVerificationEmail,
        refreshVerificationStatus,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}