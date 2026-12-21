"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authProxyFetch, ShopApiError } from "@/lib/api";

function ResetPasswordBody() {
  const sp = useSearchParams();
  const [token, setToken] = React.useState(sp.get("token") || "");
  const [password, setPassword] = React.useState("");
  const [showPass, setShowPass] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (token.trim().length < 16) {
      setError("Enter a valid reset token.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      await authProxyFetch("/reset-password", {
        method: "POST",
        body: JSON.stringify({ token: token.trim(), password }),
      });
      setDone(true);
      toast.success("Password updated! Sign in with your new password.");
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Reset link is invalid or expired.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-3 py-10 sm:px-5">
      <div className="border border-border bg-white p-6 sm:p-8 space-y-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Account Recovery
          </p>
          <h1 className="mt-1 text-2xl font-black uppercase tracking-tight">
            Reset Password
          </h1>
        </div>

        {done ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 border border-border bg-background/50 p-4 text-sm">
              <CheckCircle2
                className="mt-0.5 size-5 shrink-0 text-success"
                strokeWidth={2}
              />
              <p>Your password has been updated. You can sign in now.</p>
            </div>
            <Button size="lg" className="w-full" render={<Link href="/account" />}>
              Sign In
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 border border-destructive bg-white p-3 text-xs font-medium text-destructive"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  strokeWidth={2}
                />
                <span>{error}</span>
              </div>
            )}

            <div>
              <Label htmlFor="rp-token">Reset Token</Label>
              <Input
                id="rp-token"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="rp-pass">New Password (min 8 chars)</Label>
              <div className="relative mt-1.5">
                <Input
                  id="rp-pass"
                  type={showPass ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
                >
                  {showPass ? (
                    <EyeOff className="size-4" strokeWidth={1.9} />
                  ) : (
                    <Eye className="size-4" strokeWidth={1.9} />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              size="lg"
              className="w-full"
            >
              {loading && (
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />
              )}
              <span>{loading ? "Updating..." : "Update Password"}</span>
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center text-sm">
          Loading reset form...
        </div>
      }
    >
      <ResetPasswordBody />
    </React.Suspense>
  );
}
