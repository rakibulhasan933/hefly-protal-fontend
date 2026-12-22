"use client";

import { RouteErrorCard } from "@/components/ui/route-error";

export default function RootError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <RouteErrorCard reset={reset} />;
}
