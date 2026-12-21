"use client";

import * as React from "react";
import { AuthProvider } from "@/components/auth/auth-provider";
import { CartProvider } from "@/components/cart/cart-provider";
import { Toaster } from "@/components/ui/sonner";
import { captureCampaignSource } from "@/lib/campaign";
import type { PublicSettingsDto } from "@/lib/contracts";

function CampaignCapture() {
  React.useEffect(() => {
    captureCampaignSource();
  }, []);
  return null;
}

export function AppProviders({
  children,
  publicSettings,
}: {
  children: React.ReactNode;
  publicSettings: PublicSettingsDto;
}) {
  return (
    <AuthProvider>
      <CartProvider publicSettings={publicSettings}>
        <CampaignCapture />
        {children}
        <Toaster position="top-center" />
      </CartProvider>
    </AuthProvider>
  );
}
