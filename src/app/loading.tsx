export default function HomeLoading() {
  return (
    <div
      className="space-y-10 bg-[#cde3fe] pb-12"
      aria-busy="true"
      aria-label="Loading storefront"
    >
      <div className="mx-auto max-w-[1320px] px-3 pt-4 sm:px-5">
        <div className="h-[430px] w-full animate-pulse rounded-2xl border border-black/15 bg-white/80 sm:h-[500px] lg:h-[540px]" />
      </div>

      <div className="mx-auto max-w-[1320px] space-y-4 px-3 sm:px-5">
        <div className="flex items-end justify-between border-b border-black/15 pb-4">
          <div className="space-y-2">
            <div className="h-3 w-24 animate-pulse rounded-md bg-white/75" />
            <div className="h-7 w-48 animate-pulse rounded-lg bg-white/75" />
          </div>
          <div className="h-11 w-28 animate-pulse rounded-xl border border-black/15 bg-white" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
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
  );
}
