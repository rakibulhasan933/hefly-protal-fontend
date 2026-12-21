"use client";

import * as React from "react";
import { toast } from "sonner";
import { authProxyFetch } from "@/lib/api";
import type { CustomerProfileDto } from "@/lib/contracts";

interface AuthContextValue {
  user: CustomerProfileDto | null;
  loading: boolean;
  refreshUser: () => Promise<CustomerProfileDto | null>;
  setUser: React.Dispatch<React.SetStateAction<CustomerProfileDto | null>>;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<CustomerProfileDto | null>(null);
  const [loading, setLoading] = React.useState(true);

  const refreshUser = React.useCallback(async () => {
    try {
      const data = await authProxyFetch<{ user: CustomerProfileDto | null }>(
        "/me",
      );
      setUser(data.user ?? null);
      return data.user ?? null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    authProxyFetch<{ user: CustomerProfileDto | null }>("/me")
      .then((data) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const logout = React.useCallback(async () => {
    try {
      await authProxyFetch<{ ok: boolean }>("/logout", { method: "POST" });
    } finally {
      setUser(null);
      toast.success("Signed out");
    }
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      refreshUser,
      setUser,
      logout,
    }),
    [user, loading, refreshUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
