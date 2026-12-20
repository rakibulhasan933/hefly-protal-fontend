import type { Metadata } from "next";
import Link from "next/link";
import { PackageSearch, Store, User } from "lucide-react";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
};

export default function AccountPlaceholderPage() {
  return (
    <div className="mx-auto max-w-2xl px-3 py-10 sm:px-5">
      <div className="border border-border bg-white p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <div className="inline-flex size-11 items-center justify-center border border-border bg-background">
            <User className="size-5" strokeWidth={1.9} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Customer Portal
            </p>
            <h1 className="text-xl font-black uppercase tracking-tight">
              My Account
            </h1>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Customer sign-in, saved addresses, order history, and exchange requests
          are arriving in the next step. Meanwhile, you can place orders as a
          guest or track any order below.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/track"
            className="inline-flex min-h-11 items-center gap-2 bg-primary px-5 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          >
            <PackageSearch className="size-4" strokeWidth={1.9} />
            <span>Track an Order</span>
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center gap-2 border border-border bg-white px-5 text-xs font-bold uppercase tracking-wider hover:bg-muted"
          >
            <Store className="size-4" strokeWidth={1.9} />
            <span>Return to Shop</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
