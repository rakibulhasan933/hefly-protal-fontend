export default function CartLoading() {
  return (
    <div
      className="mx-auto max-w-[1320px] space-y-6 bg-[#cde3fe] px-3 py-6 sm:px-5 sm:py-8"
      aria-busy="true"
      aria-label="Loading cart"
    >
      <div className="space-y-2 border-b border-black/15 pb-4">
        <div className="h-3 w-20 animate-pulse rounded-md bg-white/75" />
        <div className="h-8 w-44 animate-pulse rounded-lg bg-white/75" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-black/15 bg-white"
            />
          ))}
        </div>
        <div className="lg:col-span-4">
          <div className="h-56 animate-pulse rounded-2xl border border-black/15 bg-white" />
        </div>
      </div>
    </div>
  );
}
