import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-3 py-16 sm:px-5 sm:py-24">
      <div className="space-y-4 rounded-2xl border border-black/15 bg-white p-6 text-center shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:p-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-600">
          404 · Not Found
        </p>
        <h1 className="text-2xl font-black uppercase tracking-tight text-black sm:text-3xl">
          Page Not Found
        </h1>
        <p className="text-sm text-neutral-600">
          The page or product you requested is unavailable or moved.
        </p>
        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-black bg-black px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
          >
            <span>Browse Shop</span>
            <ArrowRight className="size-4" strokeWidth={1.9} />
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-black/20 bg-white px-6 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:border-black"
          >
            <Home className="size-4" strokeWidth={1.9} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
