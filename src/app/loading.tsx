export default function HomeLoading() {
  return (
    <div className="space-y-10 pb-12" aria-busy="true" aria-label="Loading storefront">
      <div className="mx-auto max-w-[1320px] px-3 pt-4 sm:px-5">
        <div className="h-[430px] w-full animate-pulse border border-border bg-white/80 sm:h-[500px] lg:h-[540px]" />
      </div>

      <div className="mx-auto max-w-[1320px] px-3 sm:px-5 space-y-4">
        <div className="flex items-end justify-between border-b border-border pb-4">
          <div className="space-y-2">
            <div className="h-3 w-24 animate-pulse bg-white" />
            <div className="h-7 w-48 animate-pulse bg-white" />
          </div>
          <div className="h-11 w-28 animate-pulse border border-border bg-white" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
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
  );
}
