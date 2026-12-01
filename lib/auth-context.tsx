"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  deleteUser,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { firebaseConfigured, getFirebaseAuth } from "./firebase";
import { deleteAllData, getProfile, saveProfile, watchProfile } from "./db";
import type { Profile } from "./types";

interface AuthState {
  user: User | null;
  profile: Profile | null;
  /** true until Firebase has told us whether someone is signed in */
  loading: boolean;
  /** true until the profile document has been fetched (when signed in) */
  profileLoading: boolean;
  configured: boolean;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (name: string, email: string, password: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Deletes all of the user's data, then their login. */
  deleteAccount: () => Promise<void>;
  updateProfileData: (data: Partial<Profile>) => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    if (!firebaseConfigured) {
      setLoading(false);
      setProfileLoading(false);
      return;
    }
    return onAuthStateChanged(getFirebaseAuth(), (u) => {
      setUser(u);
      setLoading(false);
      if (!u) {
        setProfile(null);
        setProfileLoading(false);
      } else {
        setProfileLoading(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsub = watchProfile(
      user.uid,
      (p) => {
        setProfile(p);
        setProfileLoading(false);
      },
      () => setProfileLoading(false),
    );
    return unsub;
  }, [user]);

  const ensureProfile = useCallback(async (u: User, name?: string) => {
    const existing = await getProfile(u.uid);
    if (!existing) {
      await saveProfile(u.uid, {
        displayName: name || u.displayName || "",
        email: u.email || "",
        language: "en",
        stage: "postpartum",
        onboarded: false,
        createdAt: Date.now(),
      });
    }
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      profile,
      loading,
      profileLoading,
      configured: firebaseConfigured,
      async signInEmail(email, password) {
        const cred = await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
        await ensureProfile(cred.user);
      },
      async signUpEmail(name, email, password) {
        const cred = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
        if (name) await updateProfile(cred.user, { displayName: name });
        await ensureProfile(cred.user, name);
      },
      async signInGoogle() {
        const cred = await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());
        await ensureProfile(cred.user);
      },
      async resetPassword(email) {
        await sendPasswordResetEmail(getFirebaseAuth(), email);
      },
      async signOut() {
        await fbSignOut(getFirebaseAuth());
      },
      async deleteAccount() {
        if (!user) throw new Error("Not signed in");
        await deleteAllData(user.uid);
        await deleteUser(user);
      },
      async updateProfileData(data) {
        if (!user) throw new Error("Not signed in");
        await saveProfile(user.uid, data);
      },
      async getIdToken() {
        return user ? user.getIdToken() : null;
      },
    }),
    [user, profile, loading, profileLoading, ensureProfile],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside <AuthProvider>");
  return v;
}

/** Friendly messages for Firebase auth error codes. */
export function authErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  switch (code) {
    case "auth/invalid-email":
      return "That email address doesn’t look right.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
    case "auth/invalid-login-credentials":
      return "Email or password is incorrect.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Please choose a password with at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "No connection. Check your internet and try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in window. Allow pop-ups and try again.";
    case "auth/operation-not-allowed":
      return "This sign-in method isn’t switched on yet. Enable it in the Firebase console (Authentication → Sign-in method).";
    case "auth/unauthorized-domain":
      return "This website address isn’t authorised for sign-in yet. Add it under Firebase Authentication → Settings → Authorized domains.";
    case "auth/requires-recent-login":
      return "For your security, please sign in again and then retry.";
    default:
      return "Something went wrong. Please try again.";
  }
}

/** Profile for screens that only render after onboarding. */
export function useProfile(): Profile {
  const { profile } = useAuth();
  if (!profile) throw new Error("useProfile used before the profile loaded");
  return profile;
}

export function useUid(): string {
  const { user } = useAuth();
  if (!user) throw new Error("useUid used while signed out");
  return user.uid;
}
