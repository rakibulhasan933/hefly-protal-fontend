"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authProxyFetch, ShopApiError, shopProxyFetch } from "@/lib/api";
import { sanitizeNextPath } from "@/lib/safe-next";
import { cn } from "@/lib/utils";

export function AuthCard({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [tab, setTab] = React.useState<"login" | "register">("login");

  // Login state
  const [loginEmail, setLoginEmail] = React.useState("");
  const [loginPassword, setLoginPassword] = React.useState("");
  const [showLoginPass, setShowLoginPass] = React.useState(false);
  const [loginSubmitting, setLoginSubmitting] = React.useState(false);
  const [loginError, setLoginError] = React.useState<string | null>(null);
  const [needsVerifyEmail, setNeedsVerifyEmail] = React.useState<string | null>(
    null,
  );

  // Register state
  const [regName, setRegName] = React.useState("");
  const [regEmail, setRegEmail] = React.useState("");
  const [regPassword, setRegPassword] = React.useState("");
  const [showRegPass, setShowRegPass] = React.useState(false);
  const [honeypot, setHoneypot] = React.useState("");
  const [formToken, setFormToken] = React.useState("");
  const [regSubmitting, setRegSubmitting] = React.useState(false);
  const [regError, setRegError] = React.useState<string | null>(null);

  // Verify pending screen state
  const [pendingVerifyEmail, setPendingVerifyEmail] = React.useState<
    string | null
  >(null);
  const [resendLoading, setResendLoading] = React.useState(false);
  const [resendCooldown, setResendCooldown] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    shopProxyFetch<{ formToken: string }>("/auth/form-token")
      .then((res) => {
        if (active && res.formToken) setFormToken(res.formToken);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = window.setTimeout(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [resendCooldown]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setNeedsVerifyEmail(null);

    const email = loginEmail.trim().toLowerCase();
    if (!email || !loginPassword) {
      setLoginError("Enter both your email and password.");
      return;
    }

    setLoginSubmitting(true);
    try {
      await authProxyFetch("/login", {
        method: "POST",
        body: JSON.stringify({ email, password: loginPassword }),
      });
      await refreshUser();
      toast.success("Welcome back!");
      if (nextPath) {
        router.replace(sanitizeNextPath(nextPath, "/account"));
      }
    } catch (err) {
      const apiErr = err instanceof ShopApiError ? err : null;
      const msg = apiErr?.message || "Invalid email or password.";
      setLoginError(msg);
      if (apiErr?.code === "EMAIL_NOT_VERIFIED") {
        setNeedsVerifyEmail(email);
      }
      toast.error(msg);
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    const name = regName.trim();
    const email = regEmail.trim().toLowerCase();
    if (name.length < 2) {
      setRegError("Enter your full name.");
      return;
    }
    if (!email) {
      setRegError("Enter a valid email address.");
      return;
    }
    if (regPassword.length < 8) {
      setRegError("Password must be at least 8 characters.");
      return;
    }

    setRegSubmitting(true);
    try {
      const res = await authProxyFetch<{ message: string }>("/register", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          password: regPassword,
          website: honeypot,
          formToken: formToken || undefined,
        }),
      });
      setPendingVerifyEmail(email);
      setResendCooldown(30);
      toast.success(res.message || "Check your email to verify your account.");
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Unable to create account right now.";
      setRegError(msg);
      toast.error(msg);
    } finally {
      setRegSubmitting(false);
    }
  };

  const handleResend = async (targetEmail: string) => {
    if (resendCooldown > 0) return;
    setResendLoading(true);
    try {
      const res = await authProxyFetch<{ message: string }>(
        "/resend-verification",
        {
          method: "POST",
          body: JSON.stringify({ email: targetEmail }),
        },
      );
      setResendCooldown(30);
      toast.success(res.message || "Verification link sent.");
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Could not resend verification email.";
      toast.error(msg);
    } finally {
      setResendLoading(false);
    }
  };

  if (pendingVerifyEmail) {
    return (
      <div className="mx-auto max-w-md border border-border bg-white p-6 sm:p-8 space-y-5">
        <div className="inline-flex size-12 items-center justify-center border border-border bg-background">
          <MailCheck className="size-6" strokeWidth={1.9} />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Verify Email
          </p>
          <h1 className="mt-1 text-2xl font-black uppercase tracking-tight">
            Check Your Email
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            We sent a verification link to{" "}
            <strong className="text-foreground">{pendingVerifyEmail}</strong>.
            Open the link to activate your account. Any guest orders placed
            with this email will appear once verified.
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <Button
            type="button"
            variant="outline"
            disabled={resendLoading || resendCooldown > 0}
            onClick={() => handleResend(pendingVerifyEmail)}
            className="w-full"
          >
            {resendLoading ? (
              <Loader2 className="size-4 animate-spin" strokeWidth={2} />
            ) : (
              <RefreshCw className="size-4" strokeWidth={1.9} />
            )}
            <span>
              {resendCooldown > 0
                ? `Resend Link (${resendCooldown}s)`
                : "Resend Verification Email"}
            </span>
          </Button>

          <Link
            href="/account/verify-email"
            className="flex min-h-11 w-full items-center justify-center gap-2 bg-primary px-4 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          >
            <span>Enter Verification Token</span>
            <ArrowRight className="size-4" strokeWidth={1.9} />
          </Link>

          <button
            type="button"
            onClick={() => {
              setPendingVerifyEmail(null);
              setTab("login");
            }}
            className="min-h-10 w-full text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md border border-border bg-white">
      <div className="grid grid-cols-2 border-b border-border">
        <button
          type="button"
          onClick={() => {
            setTab("login");
            setRegError(null);
          }}
          className={cn(
            "min-h-12 text-xs font-extrabold uppercase tracking-[0.12em] transition-colors",
            tab === "login"
              ? "bg-primary text-primary-foreground"
              : "bg-white text-muted-foreground hover:bg-muted",
          )}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("register");
            setLoginError(null);
          }}
          className={cn(
            "min-h-12 border-l border-border text-xs font-extrabold uppercase tracking-[0.12em] transition-colors",
            tab === "register"
              ? "bg-primary text-primary-foreground"
              : "bg-white text-muted-foreground hover:bg-muted",
          )}
        >
          Register
        </button>
      </div>

      {tab === "login" ? (
        <form onSubmit={handleLogin} className="p-6 sm:p-7 space-y-4">
          <div>
            <h1 className="text-xl font-black uppercase tracking-tight">
              Welcome Back
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Sign in with your verified email to track orders and manage sizes.
            </p>
          </div>

          {loginError && (
            <div
              role="alert"
              className="flex items-start gap-2 border border-destructive bg-white p-3 text-xs font-medium text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
              <div className="space-y-2">
                <p>{loginError}</p>
                {needsVerifyEmail && (
                  <button
                    type="button"
                    disabled={resendLoading || resendCooldown > 0}
                    onClick={() => handleResend(needsVerifyEmail)}
                    className="inline-flex min-h-8 items-center gap-1.5 border border-primary bg-primary px-2.5 text-[11px] font-bold uppercase text-primary-foreground disabled:opacity-50"
                  >
                    {resendLoading && (
                      <Loader2 className="size-3 animate-spin" strokeWidth={2} />
                    )}
                    <span>
                      {resendCooldown > 0
                        ? `Resent (${resendCooldown}s)`
                        : "Resend Verification"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="login-pass">Password</Label>
              <Link
                href="/account/forgot-password"
                className="text-xs font-semibold text-muted-foreground hover:text-foreground hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1.5">
              <Input
                id="login-pass"
                type={showLoginPass ? "text" : "password"}
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your password"
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowLoginPass((v) => !v)}
                aria-label={showLoginPass ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
              >
                {showLoginPass ? (
                  <EyeOff className="size-4" strokeWidth={1.9} />
                ) : (
                  <Eye className="size-4" strokeWidth={1.9} />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loginSubmitting}
            size="lg"
            className="w-full"
          >
            {loginSubmitting && (
              <Loader2 className="size-4 animate-spin" strokeWidth={2} />
            )}
            <span>{loginSubmitting ? "Signing In..." : "Sign In"}</span>
          </Button>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="p-6 sm:p-7 space-y-4">
          {/* Hidden anti-bot honeypot */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="reg-website">Website</label>
            <input
              id="reg-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div>
            <h1 className="text-xl font-black uppercase tracking-tight">
              Create Account
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Save your usual size, addresses, and track orders in one place.
            </p>
          </div>

          {regError && (
            <div
              role="alert"
              className="flex items-start gap-2 border border-destructive bg-white p-3 text-xs font-medium text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
              <span>{regError}</span>
            </div>
          )}

          <div>
            <Label htmlFor="reg-name">Full Name</Label>
            <Input
              id="reg-name"
              required
              autoComplete="name"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="e.g. Tariq Rahman"
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="reg-email">Email</Label>
            <Input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="reg-pass">Password (min 8 chars)</Label>
            <div className="relative mt-1.5">
              <Input
                id="reg-pass"
                type={showRegPass ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Create a strong password"
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowRegPass((v) => !v)}
                aria-label={showRegPass ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
              >
                {showRegPass ? (
                  <EyeOff className="size-4" strokeWidth={1.9} />
                ) : (
                  <Eye className="size-4" strokeWidth={1.9} />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={regSubmitting}
            size="lg"
            className="w-full"
          >
            {regSubmitting && (
              <Loader2 className="size-4 animate-spin" strokeWidth={2} />
            )}
            <span>{regSubmitting ? "Creating..." : "Create Account"}</span>
          </Button>
        </form>
      )}
    </div>
  );
}
