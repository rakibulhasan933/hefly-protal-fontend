export default function AccountLoading() {
  return (
    <div
      className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8 space-y-5"
      aria-busy="true"
      aria-label="Loading account"
    >
      <div className="h-28 animate-pulse border border-primary bg-white" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-3 h-56 animate-pulse border border-border bg-white" />
        <div className="lg:col-span-9 h-72 animate-pulse border border-border bg-white" />
      </div>
    </div>
  );
}
