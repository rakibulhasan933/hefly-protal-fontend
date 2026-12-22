export default function AccountOrdersLoading() {
  return (
    <div
      className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8 space-y-5"
      aria-busy="true"
      aria-label="Loading orders"
    >
      <div className="h-28 animate-pulse border border-primary bg-white" />
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-36 animate-pulse border border-border bg-white"
          />
        ))}
      </div>
    </div>
  );
}
