"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthCard } from "@/components/account/auth-card";
import { useAuth } from "@/components/auth/auth-provider";
import { sanitizeNextPath } from "@/lib/safe-next";

export function LoginView({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const safeNext = sanitizeNextPath(nextPath, "/account");

  React.useEffect(() => {
    if (!loading && user) {
      router.replace(safeNext);
    }
  }, [loading, user, safeNext, router]);

  if (loading || user) {
    return (
      <div className="mx-auto flex max-w-md items-center justify-center px-4 py-20 text-sm font-semibold text-muted-foreground gap-2">
        <Loader2 className="size-4 animate-spin" strokeWidth={2} />
        <span>{user ? "Redirecting..." : "Checking session..."}</span>
      </div>
    );
  }

  return <AuthCard nextPath={safeNext} />;
}
