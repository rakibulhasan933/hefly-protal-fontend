import type { Metadata } from "next";
import { fetchPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Hefly handles customer order and contact details.",
};

export default async function PrivacyPage() {
  const settings = await fetchPublicSettings();

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-5 sm:py-12 space-y-6">
      <div className="border-b border-border pb-4">
        <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Legal
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight uppercase">
          Privacy Policy
        </h1>
      </div>

      <div className="border border-border bg-white p-6 sm:p-8 space-y-4 text-sm leading-relaxed">
        <p>
          {settings.shopContact.brandName} collects only the delivery details
          (name, phone number, address, and optional email) needed to confirm,
          ship, and support your order.
        </p>
        <p>
          We never sell customer phone numbers or addresses. For privacy
          requests or data removal, email{" "}
          <strong>{settings.shopContact.email}</strong>.
        </p>
      </div>
    </div>
  );
}
