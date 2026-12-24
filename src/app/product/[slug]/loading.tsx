import { ViewTransition } from "react";

export default function ProductLoading() {
  return (
    <ViewTransition exit="vt-fade-out" default="none">
      <div
        className="mx-auto max-w-[1320px] space-y-10 bg-[#cde3fe] px-3 py-6 sm:px-5 sm:py-8"
        aria-busy="true"
        aria-label="Loading product"
      >
        <div className="h-4 w-48 animate-pulse rounded-md bg-white/75" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-3 lg:col-span-7">
            <div className="rounded-2xl border border-black/15 bg-white p-2">
              <div className="aspect-[4/5] w-full animate-pulse rounded-lg bg-neutral-100" />
            </div>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square animate-pulse rounded-lg border border-black/15 bg-white"
                />
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="space-y-5 rounded-2xl border border-black/15 bg-white p-5 sm:p-7">
              <div className="h-3 w-24 animate-pulse rounded-md bg-neutral-100" />
              <div className="h-8 w-3/4 animate-pulse rounded-lg bg-neutral-100" />
              <div className="h-7 w-1/3 animate-pulse rounded-lg bg-neutral-100" />
              <div className="grid grid-cols-4 gap-2 pt-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-11 animate-pulse rounded-xl bg-neutral-100"
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="h-12 animate-pulse rounded-xl bg-neutral-100" />
                <div className="h-12 animate-pulse rounded-xl bg-neutral-100" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ViewTransition>
  );
}
