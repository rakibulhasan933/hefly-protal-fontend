import type { Metadata } from "next";
import { AccountPageClient } from "@/components/account/account-dashboard";
import { fetchPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const publicSettings = await fetchPublicSettings();
  return <AccountPageClient publicSettings={publicSettings} />;
}
