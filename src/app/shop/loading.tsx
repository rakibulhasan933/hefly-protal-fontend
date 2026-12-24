import { ViewTransition } from "react";

export default function ShopLoading() {
  return (
    <ViewTransition exit="vt-fade-out" default="none">
      <div
        className="mx-auto max-w-[1320px] space-y-6 bg-[#cde3fe] px-3 py-6 sm:px-5 sm:py-8"
        aria-busy="true"
        aria-label="Loading shop collection"
      >
        <div className="space-y-2 border-b border-black/15 pb-4">
          <div className="h-3 w-20 animate-pulse rounded-md bg-white/75" />
          <div className="h-8 w-56 animate-pulse rounded-lg bg-white/75" />
        </div>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          <div className="hidden w-64 shrink-0 space-y-4 rounded-2xl border border-black/15 bg-white p-4 lg:block">
            <div className="h-5 w-28 animate-pulse rounded-md bg-neutral-100" />
            <div className="h-9 w-full animate-pulse rounded-lg bg-neutral-100" />
            <div className="h-9 w-full animate-pulse rounded-lg bg-neutral-100" />
            <div className="h-9 w-full animate-pulse rounded-lg bg-neutral-100" />
          </div>

          <div className="min-w-0 flex-1 space-y-4">
            <div className="h-14 w-full animate-pulse rounded-2xl border border-black/15 bg-white" />
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-black/15 bg-white p-2 shadow-xs"
                >
                  <div className="aspect-[4/5] w-full animate-pulse rounded-lg bg-neutral-100" />
                  <div className="space-y-2 p-2.5 sm:p-3">
                    <div className="h-4 w-4/5 animate-pulse rounded-md bg-neutral-100" />
                    <div className="h-5 w-1/3 animate-pulse rounded-md bg-neutral-100" />
                    <div className="h-11 w-full animate-pulse rounded-xl bg-neutral-100" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ViewTransition>
  );
}
