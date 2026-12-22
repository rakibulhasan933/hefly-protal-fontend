"use client";

import { RouteErrorCard } from "@/components/ui/route-error";

export default function ShopError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorCard
      title="Could not load shop"
      message="There was a problem fetching products. Please retry."
      reset={reset}
      homeHref="/"
    />
  );
}
