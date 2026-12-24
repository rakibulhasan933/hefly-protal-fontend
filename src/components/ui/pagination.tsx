"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

function buildPageRange(
  current: number,
  totalPages: number,
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = new Set<number>([
    1,
    totalPages,
    current - 1,
    current,
    current + 1,
  ]);
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  const out: Array<number | "ellipsis"> = [];
  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i]!;
    if (i > 0 && p - sorted[i - 1]! > 1) {
      out.push("ellipsis");
    }
    out.push(p);
  }
  return out;
}

export function Pagination({
  page,
  limit,
  total,
  totalPages,
  basePath,
  query,
  hrefBuilder,
  onPageChange,
  className,
}: {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  basePath?: string;
  query?: Record<string, string | undefined>;
  hrefBuilder?: (targetPage: number) => string;
  onPageChange?: (targetPage: number) => void;
  className?: string;
}) {
  if (total <= 0) return null;

  const buildHref = (targetPage: number): string | null => {
    if (hrefBuilder) return hrefBuilder(targetPage);
    if (!basePath) return null;
    const sp = new URLSearchParams();
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== "") sp.set(k, v);
      }
    }
    if (targetPage > 1) sp.set("page", String(targetPage));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const start = (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);
  const items = buildPageRange(page, Math.max(1, totalPages));

  const renderControl = (
    target: number,
    label: React.ReactNode,
    disabled: boolean,
    isActive: boolean,
    ariaLabel: string,
  ) => {
    const baseClass = cn(
      "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm font-bold transition-colors tabular-nums",
      isActive
        ? "border-black bg-black text-white"
        : "border-transparent text-foreground hover:border-black/40",
      disabled && "pointer-events-none opacity-30",
    );

    const resolvedHref = buildHref(target);
    if (resolvedHref && !disabled && !isActive) {
      return (
        <Link
          key={ariaLabel}
          href={resolvedHref}
          prefetch={false}
          aria-label={ariaLabel}
          className={baseClass}
        >
          {label}
        </Link>
      );
    }

    return (
      <button
        key={ariaLabel}
        type="button"
        disabled={disabled || isActive}
        aria-current={isActive ? "page" : undefined}
        aria-label={ariaLabel}
        onClick={() => onPageChange?.(target)}
        className={baseClass}
      >
        {label}
      </button>
    );
  };

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-col items-center gap-3 border-t border-black/15 pt-6",
        className,
      )}
    >
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1">
          {renderControl(
            Math.max(1, page - 1),
            <ChevronLeft className="size-4" />,
            page <= 1,
            false,
            "Previous page",
          )}

          {items.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                aria-hidden="true"
                className="min-w-8 text-center"
              >
                …
              </span>
            ) : (
              renderControl(
                entry,
                entry,
                false,
                entry === page,
                `Page ${entry}`,
              )
            ),
          )}

          {renderControl(
            Math.min(totalPages, page + 1),
            <ChevronRight className="size-4" />,
            page >= totalPages,
            false,
            "Next page",
          )}
        </div>
      )}

      <p className="text-xs text-muted-foreground tabular-nums">
        Showing {start}–{end} of {total}
      </p>
    </nav>
  );
}
