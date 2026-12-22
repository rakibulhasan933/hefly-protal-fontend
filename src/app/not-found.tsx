import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-3 py-16 sm:px-5 sm:py-24">
      <div className="border border-border bg-white p-6 sm:p-10 text-center space-y-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          404 · Not Found
        </p>
        <h1 className="text-2xl font-black uppercase tracking-tight sm:text-3xl">
          Page Not Found
        </h1>
        <p className="text-sm text-muted-foreground">
          The page or product you requested is unavailable or moved.
        </p>
        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center justify-center gap-2 bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          >
            <span>Browse Shop</span>
            <ArrowRight className="size-4" strokeWidth={1.9} />
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 border border-border bg-white px-6 text-xs font-bold uppercase tracking-wider text-foreground hover:bg-muted"
          >
            <Home className="size-4" strokeWidth={1.9} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
