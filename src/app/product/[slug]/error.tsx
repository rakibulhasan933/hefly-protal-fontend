"use client";

import { RouteErrorCard } from "@/components/ui/route-error";

export default function ProductError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorCard
      title="Could not load product"
      message="We could not retrieve this product right now. Please try again."
      reset={reset}
      homeHref="/shop"
      homeLabel="Browse Shop"
    />
  );
}
