"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authProxyFetch, ShopApiError } from "@/lib/api";

function VerifyEmailBody() {
  const sp = useSearchParams();
  const urlToken = sp.get("token") || "";
  const { refreshUser } = useAuth();

  const [token, setToken] = React.useState(urlToken);
  const [loading, setLoading] = React.useState(Boolean(urlToken));
  const [verified, setVerified] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const attemptedUrlRef = React.useRef(false);

  const submitVerify = React.useCallback(
    async (tok: string) => {
      setError(null);
      setLoading(true);
      try {
        await authProxyFetch("/verify-email", {
          method: "POST",
          body: JSON.stringify({ token: tok.trim() }),
        });
        await refreshUser();
        setVerified(true);
        toast.success("Email verified! You are now signed in.");
      } catch (err) {
        const msg =
          err instanceof ShopApiError
            ? err.message
            : "Verification link is invalid or has expired.";
        setError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    },
    [refreshUser],
  );

  React.useEffect(() => {
    if (!urlToken || attemptedUrlRef.current) return;
    attemptedUrlRef.current = true;
    void submitVerify(urlToken);
  }, [urlToken, submitVerify]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (token.trim().length < 16) {
      setError("Enter a valid verification token.");
      return;
    }
    void submitVerify(token);
  };

  return (
    <div className="mx-auto max-w-md px-3 py-10 sm:px-5">
      <div className="border border-border bg-white p-6 sm:p-8 space-y-5">
        {verified ? (
          <>
            <div className="flex items-start gap-3 border-b border-border pb-4">
              <CheckCircle2
                className="mt-0.5 size-6 shrink-0 text-success"
                strokeWidth={2}
              />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Verified
                </p>
                <h1 className="mt-1 text-2xl font-black uppercase tracking-tight">
                  Email Confirmed
                </h1>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Your account is active and signed in. Any guest orders placed with
              this email will link automatically.
            </p>
            <div className="flex flex-col gap-2">
              <Button size="lg" render={<Link href="/account" />}>
                Go to My Account
              </Button>
              <Button variant="outline" render={<Link href="/shop" />}>
                Continue Shopping
              </Button>
            </div>
          </>
        ) : (
          <>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Account Verification
              </p>
              <h1 className="mt-1 text-2xl font-black uppercase tracking-tight">
                Verify Your Email
              </h1>
            </div>

            {loading ? (
              <div className="flex items-center gap-2 py-4 text-sm font-medium">
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />
                <span>Verifying your email link...</span>
              </div>
            ) : (
              <form onSubmit={handleManualSubmit} className="space-y-4">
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
                  <Label htmlFor="verify-token">Verification Token</Label>
                  <Input
                    id="verify-token"
                    required
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste verification token from your email"
                    className="mt-1.5"
                  />
                </div>

                <Button type="submit" size="lg" className="w-full">
                  Verify Email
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
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center text-sm">
          Loading verification...
        </div>
      }
    >
      <VerifyEmailBody />
    </React.Suspense>
  );
}
