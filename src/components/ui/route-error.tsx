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
      <div className="border border-border bg-white p-6 sm:p-8 text-center space-y-4">
        <div className="mx-auto inline-flex size-12 items-center justify-center border border-border bg-background">
          <AlertTriangle className="size-6 text-foreground" strokeWidth={1.8} />
        </div>
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Error
          </p>
          <h1 className="text-xl font-black uppercase tracking-tight sm:text-2xl">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center justify-center gap-2 bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          >
            <RefreshCw className="size-4" strokeWidth={1.9} />
            <span>Try Again</span>
          </button>
          <Link
            href={homeHref}
            className="inline-flex min-h-11 items-center justify-center gap-2 border border-border bg-white px-6 text-xs font-bold uppercase tracking-wider text-foreground hover:bg-muted"
          >
            <Home className="size-4" strokeWidth={1.9} />
            <span>{homeLabel}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
