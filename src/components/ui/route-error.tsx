"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

export function RouteErrorCard({
  title = "Something went wrong",
  message = "We could not load this page right now. Please try again.",
  reset,
  homeHref = "/",
  homeLabel = "Back to Home",
}: {
  title?: string;
  message?: string;
  reset: () => void;
  homeHref?: string;
  homeLabel?: string;
}) {
  return (
    <div className="mx-auto max-w-xl px-3 py-14 sm:px-5 sm:py-20">
      <div className="rounded-2xl border border-black/15 bg-white p-6 text-center shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:p-8 space-y-4">
        <div className="mx-auto inline-flex size-12 items-center justify-center rounded-xl border border-black/15 bg-[#cde3fe]/60">
          <AlertTriangle className="size-6 text-black" strokeWidth={1.8} />
        </div>
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-600">
            Error
          </p>
          <h1 className="text-xl font-black uppercase tracking-tight text-black sm:text-2xl">
            {title}
          </h1>
          <p className="text-sm text-neutral-600">{message}</p>
        </div>
        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-black bg-black px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
          >
            <RefreshCw className="size-4" strokeWidth={1.9} />
            <span>Try Again</span>
          </button>
          <Link
            href={homeHref}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-black/20 bg-white px-6 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:border-black"
          >
            <Home className="size-4" strokeWidth={1.9} />
            <span>{homeLabel}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
