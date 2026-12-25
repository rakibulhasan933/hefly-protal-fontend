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
    let done = false;
    const trigger = () => {
      if (done) return;
      done = true;
      setReady(true);
    };

    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "scroll",
      "touchstart",
      "keydown",
    ];
    for (const ev of events) {
      window.addEventListener(ev, trigger, { passive: true, once: true });
    }

    const timer = globalThis.setTimeout(trigger, 8000);
    return () => {
      globalThis.clearTimeout(timer);
      for (const ev of events) {
        window.removeEventListener(ev, trigger);
      }
    };
  }, [enabled]);

  if (!enabled || !ready) return null;
  return <LazyAiAssistant enabled={enabled} />;
}
