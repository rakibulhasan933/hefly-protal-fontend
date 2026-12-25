"use client";

import dynamic from "next/dynamic";
import * as React from "react";
import { CartProvider } from "@/components/cart/cart-provider";
import { captureCampaignSource } from "@/lib/campaign";
import type { PublicSettingsDto } from "@/lib/contracts";

const LazyToaster = dynamic(
  () => import("@/components/ui/sonner").then((m) => m.Toaster),
  { ssr: false },
);

function DeferredSetup() {
  const [toasterReady, setToasterReady] = React.useState(false);

  React.useEffect(() => {
    const trigger = () => {
      captureCampaignSource();
      setToasterReady(true);
    };
    const evs: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "touchstart"];
    for (const ev of evs) {
      window.addEventListener(ev, trigger, { passive: true, once: true });
    }
    const timer = window.setTimeout(trigger, 8000);
    return () => {
      window.clearTimeout(timer);
      for (const ev of evs) {
        window.removeEventListener(ev, trigger);
      }
    };
  }, []);

  return toasterReady ? <LazyToaster position="top-center" /> : null;
}

export function AppProviders({
  children,
  publicSettings,
}: {
  children: React.ReactNode;
  publicSettings: PublicSettingsDto;
}) {
  return (
    <CartProvider publicSettings={publicSettings}>
      {children}
      <DeferredSetup />
    </CartProvider>
  );
}
