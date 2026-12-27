"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { AuthenticatedUser } from "@finseed/shared-types";
import * as api from "../lib/api-client";

interface AuthState {
  user: AuthenticatedUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

async function fetchCurrentUser(): Promise<AuthenticatedUser | null> {
  if (!api.isLoggedIn()) return null;
  try {
    return await api.getMe();
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Runs once on mount, as its own local async function (not the shared `refresh` below),
  // so a fast-unmounting component never sets state on an effect that already cleaned up.
  useEffect(() => {
    let cancelled = false;
    void fetchCurrentUser().then((found) => {
      if (cancelled) return;
      setUser(found);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // For manual re-checks after a login/signup page awaits its own API call — never called
  // directly from inside an effect.
  const refresh = async () => {
    setUser(await fetchCurrentUser());
  };

  const signOut = async () => {
    await api.logout();
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, refresh, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
