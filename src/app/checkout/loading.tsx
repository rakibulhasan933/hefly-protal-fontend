export default function CheckoutLoading() {
  return (
    <div
      className="mx-auto max-w-[1200px] space-y-6 bg-[#cde3fe] px-3 py-6 sm:px-5 sm:py-8"
      aria-busy="true"
      aria-label="Loading checkout"
    >
      <div className="space-y-2 border-b border-black/15 pb-4">
        <div className="h-3 w-24 animate-pulse rounded-md bg-white/75" />
        <div className="h-8 w-56 animate-pulse rounded-lg bg-white/75" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-96 animate-pulse rounded-2xl border border-black/15 bg-white lg:col-span-7" />
        <div className="h-72 animate-pulse rounded-2xl border border-black/15 bg-white lg:col-span-5" />
      </div>
    </div>
  );
}
