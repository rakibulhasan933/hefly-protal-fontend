"use client";

import { RouteErrorCard } from "@/components/ui/route-error";

export default function OrderSuccessError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorCard
      title="Could not display receipt"
      message="Your order may already be placed. Please retry or check your status using Order Tracking."
      reset={reset}
      homeHref="/track-order"
      homeLabel="Track Order"
    />
  );
}
