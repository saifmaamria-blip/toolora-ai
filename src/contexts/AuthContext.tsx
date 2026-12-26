import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from "../lib/firebase";
import {
  FREE_BATCH_LIMIT,
  FREE_DAILY_AI_LIMIT,
  GUEST_DAILY_AI_LIMIT,
  PREMIUM_BATCH_LIMIT,
  type FavoriteItem,
  type HistoryEntry,
  type Language,
  type PlanTier,
  type ServerQuotaSnapshot,
  type ToolCategory,
  type UserProfile,
} from "../types";

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  authError: string | null;
  favorites: FavoriteItem[];
  history: HistoryEntry[];
  planTier: PlanTier;
  aiUsageToday: number;
  dailyAiLimit: number;
  batchLimit: number;
  quotaResetAt: string | null;
  getAuthToken: () => Promise<string | null>;
  refreshServerQuota: () => Promise<void>;
  applyServerQuota: (snapshot: ServerQuotaSnapshot) => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  toggleFavorite: (toolSlug: string, category: ToolCategory) => Promise<void>;
  isFavorite: (toolSlug: string) => boolean;
  recordHistory: (params: {
    toolSlug: string;
    category: ToolCategory;
    summary: string;
    fileCount?: number;
    sizeBytes?: number;
  }) => Promise<void>;
  deleteHistoryEntry: (entryId: string) => Promise<void>;
  clearAllHistory: () => Promise<void>;
  deleteAccount: () => Promise<{ ok: boolean; error?: string }>;
  updateLanguagePreference: (lang: Language) => Promise<void>;
  canUseAiQuota: () => boolean;
  consumeAiQuota: () => Promise<boolean>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [serverQuota, setServerQuota] = useState<ServerQuotaSnapshot | null>(null);

  const getAuthToken = useCallback(async (): Promise<string | null> => {
    const current = auth.currentUser;
    if (!current) return null;
    try {
      return await current.getIdToken();
    } catch {
      return null;
    }
  }, []);

  const applyServerQuota = useCallback((snapshot: ServerQuotaSnapshot) => {
    if (
      snapshot &&
      typeof snapshot.used === "number" &&
      typeof snapshot.limit === "number" &&
      typeof snapshot.remaining === "number"
    ) {
      setServerQuota(snapshot);
    }
  }, []);

  const refreshServerQuota = useCallback(async () => {
    try {
      const token = await getAuthToken();
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch("/api/ai/quota", {
        method: "GET",
        headers,
        credentials: "same-origin",
      });
      if (!res.ok) return;
      const data = (await res.json()) as ServerQuotaSnapshot;
      applyServerQuota(data);
    } catch {
      // Leave previous snapshot in place if offline
    }
  }, [getAuthToken, applyServerQuota]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setProfile(null);
        setFavorites([]);
        setHistory([]);
        void refreshServerQuota();
        return;
      }

      try {
        const ref = doc(db, "users", nextUser.uid);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          const today = getTodayKey();
          const freshName = (nextUser.displayName || "Toolora User").slice(0, 80);
          const rawPhoto = (nextUser.photoURL || "").trim().slice(0, 500);
          const freshPhoto = /^https:\/\/[^\s<>"']+$/.test(rawPhoto) ? rawPhoto : "";
          const newProfile = {
            uid: nextUser.uid,
            displayName: freshName,
            photoURL: freshPhoto,
            preferredLanguage: "en" as Language,
            planTier: "free" as PlanTier,
            aiUsageCount: 0,
            aiUsageDate: today,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(ref, newProfile);
          setProfile(newProfile);
        } else {
          const data = snap.data() as UserProfile;
          setProfile(data);
        }
      } catch (err) {
        console.error("Profile sync failed:", err);
        setProfile({
          uid: nextUser.uid,
          displayName: (nextUser.displayName || "Toolora User").slice(0, 80),
          photoURL: (nextUser.photoURL || "").slice(0, 500),
          preferredLanguage: "en",
          planTier: "free",
          aiUsageCount: 0,
          aiUsageDate: getTodayKey(),
        });
      }

      // Sync authoritative AI quota & tier from backend
      void refreshServerQuota();
    });

    return unsubscribe;
  }, [refreshServerQuota]);

  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;
    const favPath = `users/${uid}/favorites`;
    const q = query(collection(db, "users", uid, "favorites"), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: FavoriteItem[] = snap.docs.map((d) => d.data() as FavoriteItem);
        setFavorites(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, favPath);
      }
    );
    return unsub;
  }, [authReady, uid]);

  useEffect(() => {
    if (!authReady || !uid) return;
    const histPath = `users/${uid}/history`;
    const q = query(
      collection(db, "users", uid, "history"),
      orderBy("createdAt", "desc"),
      limit(30)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: HistoryEntry[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<HistoryEntry, "id">),
          id: d.id,
        }));
        setHistory(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, histPath);
      }
    );
    return unsub;
  }, [authReady, uid]);

  // Display values come from the authoritative server snapshot (fallback only before first fetch)
  const planTier: PlanTier = serverQuota?.tier === "premium" ? "premium" : "free";
  const dailyAiLimit =
    serverQuota?.limit ?? (user ? FREE_DAILY_AI_LIMIT : GUEST_DAILY_AI_LIMIT);
  const aiUsageToday = serverQuota?.used ?? 0;
  const quotaResetAt = serverQuota?.resetAt ?? null;
  const batchLimit = planTier === "premium" ? PREMIUM_BATCH_LIMIT : FREE_BATCH_LIMIT;

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign-in failed.";
      if (!msg.includes("popup-closed-by-user")) {
        setAuthError(msg);
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    await firebaseSignOut(auth);
  }, []);

  const isFavorite = useCallback(
    (toolSlug: string) => favorites.some((f) => f.toolSlug === toolSlug),
    [favorites]
  );

  const toggleFavorite = useCallback(
    async (toolSlug: string, category: ToolCategory) => {
      if (!user) {
        await signInWithGoogle();
        return;
      }
      const path = `users/${user.uid}/favorites/${toolSlug}`;
      const ref = doc(db, "users", user.uid, "favorites", toolSlug);
      const exists = favorites.some((f) => f.toolSlug === toolSlug);
      try {
        if (exists) {
          await deleteDoc(ref);
        } else {
          await setDoc(ref, {
            toolSlug: toolSlug.slice(0, 64),
            category,
            createdAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, exists ? OperationType.DELETE : OperationType.CREATE, path);
      }
    },
    [user, favorites, signInWithGoogle]
  );

  const recordHistory = useCallback(
    async (params: {
      toolSlug: string;
      category: ToolCategory;
      summary: string;
      fileCount?: number;
      sizeBytes?: number;
    }) => {
      if (!user) return;
      const entryId = `op_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const path = `users/${user.uid}/history/${entryId}`;
      try {
        await setDoc(doc(db, "users", user.uid, "history", entryId), {
          id: entryId,
          toolSlug: params.toolSlug.slice(0, 64),
          category: params.category,
          summary: (params.summary.trim() || params.toolSlug).slice(0, 160),
          fileCount: Math.max(0, Math.min(500, Math.round(params.fileCount ?? 0))),
          sizeBytes: Math.max(0, Math.min(1073741824, Math.round(params.sizeBytes ?? 0))),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn("Could not save history entry:", path, err);
      }
    },
    [user]
  );

  const deleteHistoryEntry = useCallback(
    async (entryId: string) => {
      if (!user) return;
      const path = `users/${user.uid}/history/${entryId}`;
      try {
        await deleteDoc(doc(db, "users", user.uid, "history", entryId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user]
  );

  const clearAllHistory = useCallback(async () => {
    if (!user || history.length === 0) return;
    for (const entry of history) {
      const path = `users/${user.uid}/history/${entry.id}`;
      try {
        await deleteDoc(doc(db, "users", user.uid, "history", entry.id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    }
  }, [user, history]);

  const deleteAccount = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    if (!user) return { ok: false, error: "Sign in required." };
    try {
      const token = await getAuthToken();
      if (!token) return { ok: false, error: "Could not verify your session. Please sign in again." };
      const res = await fetch("/api/account", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
        credentials: "same-origin",
      });
      const data = (await res.json().catch(() => ({}))) as { deleted?: boolean; error?: string };
      if (!res.ok || !data.deleted) {
        return {
          ok: false,
          error: data.error || "Account deletion could not be completed.",
        };
      }
      await firebaseSignOut(auth);
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error while requesting account deletion." };
    }
  }, [user, getAuthToken]);

  // Client check is strictly UX-only; the server always enforces the real limit atomically.
  const canUseAiQuota = useCallback((): boolean => {
    if (!serverQuota) return true;
    return serverQuota.remaining > 0;
  }, [serverQuota]);

  const updateLanguagePreference = useCallback(
    async (lang: Language) => {
      if (!user) return;
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, "users", user.uid), {
          preferredLanguage: lang,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) => (prev ? { ...prev, preferredLanguage: lang } : prev));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  // Kept for backward compatibility; authoritative consumption happens on POST /api/ai/process.
  const consumeAiQuota = useCallback(async (): Promise<boolean> => {
    await refreshServerQuota();
    return true;
  }, [refreshServerQuota]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        authError,
        favorites,
        history,
        planTier,
        aiUsageToday,
        dailyAiLimit,
        batchLimit,
        quotaResetAt,
        getAuthToken,
        refreshServerQuota,
        applyServerQuota,
        signInWithGoogle,
        signOut,
        toggleFavorite,
        isFavorite,
        recordHistory,
        deleteHistoryEntry,
        clearAllHistory,
        deleteAccount,
        updateLanguagePreference,
        canUseAiQuota,
        consumeAiQuota,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
