"use client";

import { RouteErrorCard } from "@/components/ui/route-error";

export default function AccountError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorCard
      title="Account unavailable"
      message="We could not load your account right now. Please try again."
      reset={reset}
      homeHref="/"
    />
  );
}
