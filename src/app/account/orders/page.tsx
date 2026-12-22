import type { Metadata } from "next";
import { AccountPageClient } from "@/components/account/account-dashboard";
import { fetchPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "My Orders",
  robots: { index: false, follow: false },
};

export default async function AccountOrdersPage() {
  const publicSettings = await fetchPublicSettings();
  return (
    <AccountPageClient
      publicSettings={publicSettings}
      initialTab="orders"
      ordersBasePath="/account/orders"
    />
  );
}
