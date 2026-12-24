export default function TrackOrderLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 bg-[#cde3fe] px-3 py-8 sm:px-5">
      <div className="h-12 w-56 animate-pulse rounded-lg bg-white/75" />
      <div className="space-y-4 rounded-2xl border border-black/15 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="h-11 animate-pulse rounded-xl bg-neutral-100" />
          <div className="h-11 animate-pulse rounded-xl bg-neutral-100" />
        </div>
        <div className="h-11 w-36 animate-pulse rounded-xl bg-neutral-100" />
      </div>
    </div>
  );
}
