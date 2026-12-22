export default function CartLoading() {
  return (
    <div
      className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8 space-y-6"
      aria-busy="true"
      aria-label="Loading cart"
    >
      <div className="border-b border-border pb-4 space-y-2">
        <div className="h-3 w-20 animate-pulse bg-white" />
        <div className="h-8 w-44 animate-pulse bg-white" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse border border-border bg-white"
            />
          ))}
        </div>
        <div className="lg:col-span-4">
          <div className="h-56 animate-pulse border border-border bg-white" />
        </div>
      </div>
    </div>
  );
}
