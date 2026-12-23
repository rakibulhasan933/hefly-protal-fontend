"use client";

import { RouteErrorCard } from "@/components/ui/route-error";

export default function TrackOrderError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorCard
      title="Order tracking unavailable"
      message="We couldn't load the order tracking form right now. Please try again."
      reset={reset}
      homeHref="/"
      homeLabel="Back to Home"
    />
  );
}
