import { ViewTransition } from "react";

export default function ShopLoading() {
  return (
    <ViewTransition exit="vt-fade-out" default="none">
      <div
        className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8 space-y-6"
      aria-busy="true"
      aria-label="Loading shop collection"
    >
      <div className="border-b border-border pb-4 space-y-2">
        <div className="h-3 w-20 animate-pulse bg-white" />
        <div className="h-8 w-56 animate-pulse bg-white" />
      </div>

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="hidden lg:block w-64 shrink-0 border border-border bg-white p-4 space-y-4">
          <div className="h-5 w-28 animate-pulse bg-muted" />
          <div className="h-9 w-full animate-pulse bg-muted" />
          <div className="h-9 w-full animate-pulse bg-muted" />
          <div className="h-9 w-full animate-pulse bg-muted" />
        </div>

        <div className="flex-1 min-w-0 space-y-4">
          <div className="h-14 w-full animate-pulse border border-border bg-white" />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="border border-border bg-white">
                <div className="aspect-[4/5] w-full animate-pulse bg-muted" />
                <div className="space-y-2 p-3 sm:p-4 bg-background">
                  <div className="h-4 w-4/5 animate-pulse bg-white" />
                  <div className="h-5 w-1/3 animate-pulse bg-white" />
                  <div className="h-11 w-full animate-pulse bg-white" />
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
