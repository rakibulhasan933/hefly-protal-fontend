"use client";

import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";

export function InlineRetryBanner({
  message = "We could not load items right now. Please try again.",
}: {
  message?: string;
}) {
  const router = useRouter();
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 border border-destructive/50 bg-white p-4 text-xs"
    >
      <span className="inline-flex items-center gap-2 font-semibold text-destructive">
        <AlertCircle className="size-4 shrink-0" strokeWidth={1.9} />
        <span>{message}</span>
      </span>
      <button
        type="button"
        onClick={() => router.refresh()}
        className="inline-flex min-h-10 items-center gap-1.5 border border-border bg-white px-4 text-xs font-bold uppercase tracking-wider text-foreground hover:bg-muted"
      >
        <RefreshCw className="size-3.5" strokeWidth={1.9} />
        <span>Retry</span>
      </button>
    </div>
  );
}
