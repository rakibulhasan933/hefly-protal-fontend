"use client";

import { RouteErrorCard } from "@/components/ui/route-error";

export default function CheckoutError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorCard
      title="Checkout unavailable"
      message="We ran into a snag loading checkout. Your cart items are safe — please retry."
      reset={reset}
      homeHref="/cart"
      homeLabel="Return to Cart"
    />
  );
}
