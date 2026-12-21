"use client";

import dynamic from "next/dynamic";
import * as React from "react";

const LazyAiAssistant = dynamic(
  () => import("@/components/shop/ai-assistant").then((m) => m.AiAssistant),
  { ssr: false },
);

export function AiAssistantLoader({ enabled }: { enabled: boolean }) {
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    if (!enabled) return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === "function") {
      const id = win.requestIdleCallback(() => setReady(true), {
        timeout: 1200,
      });
      return () => {
        win.cancelIdleCallback?.(id);
      };
    }
    const timer = globalThis.setTimeout(() => setReady(true), 300);
    return () => globalThis.clearTimeout(timer);
  }, [enabled]);

  if (!enabled || !ready) return null;
  return <LazyAiAssistant enabled={enabled} />;
}
