import type { Metadata } from "next";
import { LoginView } from "@/components/account/login-view";
import { sanitizeNextPath } from "@/lib/safe-next";

export const metadata: Metadata = {
  title: "Sign In",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const rawNext = Array.isArray(sp.next) ? sp.next[0] : sp.next;
  const safeNext = sanitizeNextPath(rawNext, "/account");

  return (
    <div className="mx-auto max-w-[1320px] px-3 py-8 sm:px-5 sm:py-12 space-y-4">
      {safeNext === "/checkout" && (
        <div className="mx-auto max-w-md border border-border bg-white px-4 py-3 text-xs font-semibold text-foreground">
          Sign in or register an account to complete your order. Your cart items
          will be preserved automatically.
        </div>
      )}
      <LoginView nextPath={safeNext} />
    </div>
  );
}
