export default function TrackOrderLoading() {
  return (
    <div className="mx-auto max-w-3xl px-3 py-8 sm:px-5 space-y-6">
      <div className="h-12 w-56 bg-muted animate-pulse" />
      <div className="border border-border bg-white p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="h-11 bg-muted animate-pulse" />
          <div className="h-11 bg-muted animate-pulse" />
        </div>
        <div className="h-11 w-36 bg-muted animate-pulse" />
      </div>
    </div>
  );
}
