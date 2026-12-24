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
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/50 bg-white p-4 text-sm shadow-xs"
    >
      <span className="inline-flex items-center gap-2 font-semibold text-destructive">
        <AlertCircle className="size-4 shrink-0" />
        <span>{message}</span>
      </span>
      <button
        type="button"
        onClick={() => router.refresh()}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-[1.5px] border-black bg-black px-4 text-sm font-bold text-white transition-colors hover:bg-white hover:text-black"
      >
        <RefreshCw className="size-3.5" />
        <span>Retry</span>
      </button>
    </div>
  );
}
