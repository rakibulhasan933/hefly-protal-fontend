import type { Metadata } from "next";
import { PageShell, Row } from "@/components/layout/page-shell";
import { fetchPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Exchange & Returns",
  description: "7-day size exchange and return policy at Hefly.",
};

export default async function ReturnsPolicyPage() {
  const { shopContact } = await fetchPublicSettings();
  return (
    <PageShell
      title="Exchange and returns"
      intro="You have 7 days from receiving your parcel."
    >
      <Row title="7-day size exchange">
        <p>
          If your fit is not right, you can request a size exchange or return
          within 7 days of receiving your parcel. Items must be unworn,
          unwashed, and keep all original tags attached.
        </p>
      </Row>
      <Row title="How to request">
        <p>
          Submit an exchange/return request from your customer account or call
          our support desk at <strong>{shopContact.hotline}</strong> (9am–10pm
          daily).
        </p>
      </Row>
    </PageShell>
  );
}
