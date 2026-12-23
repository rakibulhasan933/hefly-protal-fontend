import { ViewTransition } from "react";

export default function ProductLoading() {
  return (
    <ViewTransition exit="vt-fade-out" default="none">
      <div
        className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8 space-y-10"
      aria-busy="true"
      aria-label="Loading product"
    >
      <div className="h-4 w-48 animate-pulse bg-white" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7 space-y-3">
          <div className="aspect-[4/5] w-full animate-pulse border border-border bg-white" />
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square animate-pulse border border-border bg-white"
              />
            ))}
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="border border-border bg-white p-5 sm:p-7 space-y-5">
            <div className="h-3 w-24 animate-pulse bg-muted" />
            <div className="h-8 w-3/4 animate-pulse bg-muted" />
            <div className="h-7 w-1/3 animate-pulse bg-muted" />
            <div className="grid grid-cols-4 gap-2 pt-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-11 animate-pulse bg-muted" />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <div className="h-12 animate-pulse bg-muted" />
              <div className="h-12 animate-pulse bg-muted" />
            </div>
          </div>
        </div>
      </div>
    </div>
    </ViewTransition>
  );
}
