export default function OrderSuccessLoading() {
  return (
    <div className="mx-auto max-w-2xl px-3 py-10 sm:px-5">
      <div className="border border-border bg-white p-6 sm:p-8 space-y-5">
        <div className="h-8 w-2/3 bg-muted animate-pulse" />
        <div className="h-4 w-1/2 bg-muted animate-pulse" />
        <div className="h-28 w-full bg-muted animate-pulse" />
        <div className="h-24 w-full bg-muted animate-pulse" />
      </div>
    </div>
  );
}
