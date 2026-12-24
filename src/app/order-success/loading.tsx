export default function OrderSuccessLoading() {
  return (
    <div className="mx-auto max-w-2xl bg-[#cde3fe] px-3 py-10 sm:px-5">
      <div className="space-y-5 rounded-2xl border border-black/15 bg-white p-6 sm:p-8">
        <div className="h-8 w-2/3 animate-pulse rounded-lg bg-neutral-100" />
        <div className="h-4 w-1/2 animate-pulse rounded-md bg-neutral-100" />
        <div className="h-28 w-full animate-pulse rounded-xl bg-neutral-100" />
        <div className="h-24 w-full animate-pulse rounded-xl bg-neutral-100" />
      </div>
    </div>
  );
}
