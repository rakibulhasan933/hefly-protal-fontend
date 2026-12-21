"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authProxyFetch, ShopApiError } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const clean = email.trim().toLowerCase();
    if (!clean) {
      setError("Enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await authProxyFetch<{ message: string }>(
        "/forgot-password",
        {
          method: "POST",
          body: JSON.stringify({ email: clean }),
        },
      );
      setSent(true);
      toast.success(res.message || "Reset link sent if account exists.");
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Could not send password reset email.";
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
            Forgot Password
          </h1>
        </div>

        {sent ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 border border-border bg-background/50 p-4 text-sm">
              <CheckCircle2
                className="mt-0.5 size-5 shrink-0 text-success"
                strokeWidth={2}
              />
              <p>
                If an account exists for <strong>{email}</strong>, a password
                reset link has been sent.
              </p>
            </div>
            <Button
              size="lg"
              className="w-full"
              render={<Link href="/account/reset-password" />}
            >
              Enter Reset Token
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
              <Label htmlFor="fp-email">Email</Label>
              <Input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="mt-1.5"
              />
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
              <span>{loading ? "Sending..." : "Send Reset Link"}</span>
            </Button>
          </form>
        )}

        <div className="border-t border-border pt-3 text-center">
          <Link
            href="/account"
            className="text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
