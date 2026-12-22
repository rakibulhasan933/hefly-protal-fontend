"use client";

import { RouteErrorCard } from "@/components/ui/route-error";

export default function AccountOrdersError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorCard
      title="Could not load orders"
      message="We ran into an error fetching your orders. Please try again."
      reset={reset}
      homeHref="/account"
      homeLabel="Back to Account"
    />
  );
}
