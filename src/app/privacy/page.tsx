import type { Metadata } from "next";
import { fetchPublicSettings } from "@/lib/api";
import { PageShell, Row } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Hefly handles customer order and contact details.",
};

export default async function PrivacyPage() {
  const { shopContact } = await fetchPublicSettings();
  return (
    <PageShell
      title="Privacy policy"
      intro="How we handle your order and contact details."
    >
      <Row title="What we collect">
        <p>
          {shopContact.brandName} collects only the delivery details (name,
          phone number, address, and optional email) needed to confirm, ship,
          and support your order.
        </p>
      </Row>
      <Row title="Your data">
        <p>
          We never sell customer phone numbers or addresses. For privacy
          requests or data removal, email <strong>{shopContact.email}</strong>.
        </p>
      </Row>
    </PageShell>
  );
}
