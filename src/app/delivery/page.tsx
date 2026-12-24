import type { Metadata } from "next";
import { PageShell, Row } from "@/components/layout/page-shell";
import { fetchPublicSettings } from "@/lib/api";
import { formatBdtPaisa } from "@/lib/contracts";

export const metadata: Metadata = {
  title: "Delivery Policy",
  description: "Nationwide delivery charges and timelines across Bangladesh.",
};

export default async function DeliveryPolicyPage() {
  const { deliveryCharges: d, shopContact } = await fetchPublicSettings();
  const zones = [
    {
      name: "Inside Dhaka",
      price: d.insideDhakaPaisa,
      time: "Estimated 24–48 hours after phone confirmation.",
    },
    {
      name: "Outside Dhaka",
      price: d.outsideDhakaPaisa,
      time: "Estimated 3–5 business days via courier.",
    },
  ];
  return (
    <PageShell
      title="Delivery policy"
      intro="Charges and timelines across Bangladesh."
    >
      {zones.map((z) => (
        <Row key={z.name} title={z.name}>
          <p className="text-3xl font-black tabular-nums">
            {formatBdtPaisa(z.price)}
          </p>
          <p>{z.time}</p>
        </Row>
      ))}
      <Row title="Good to know">
        {d.freeDeliveryThresholdPaisa ? (
          <p className="font-bold">
            Free nationwide delivery applies automatically on orders over{" "}
            {formatBdtPaisa(d.freeDeliveryThresholdPaisa)}.
          </p>
        ) : null}
        <p>
          Cash on Delivery orders may require a quick verification call from{" "}
          <strong>{shopContact.hotline}</strong> before dispatch.
        </p>
      </Row>
    </PageShell>
  );
}
