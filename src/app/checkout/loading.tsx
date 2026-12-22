export default function CheckoutLoading() {
  return (
    <div
      className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8 space-y-6"
      aria-busy="true"
      aria-label="Loading checkout"
    >
      <div className="border-b border-border pb-4 space-y-2">
        <div className="h-3 w-24 animate-pulse bg-white" />
        <div className="h-8 w-56 animate-pulse bg-white" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 h-96 animate-pulse border border-border bg-white" />
        <div className="lg:col-span-5 h-72 animate-pulse border border-border bg-white" />
      </div>
    </div>
  );
}
