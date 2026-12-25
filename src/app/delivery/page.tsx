import type { Metadata } from "next";
import { PageShell, Row } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "Delivery Policy",
  description:
    "HeFly offers nationwide delivery across Bangladesh through courier services.",
};

const DELIVERY_TERMS = [
  {
    label: "Order Confirmation",
    text: "Our team may contact you to confirm your order before dispatch.",
  },
  {
    label: "Delivery Time",
    text: "Delivery time depends on your location and courier service.",
  },
  {
    label: "Delivery Charge",
    text: "Charges vary depending on the delivery location and will be communicated before confirmation.",
  },
  {
    label: "Payment",
    text: "Cash on Delivery (COD) is available.",
  },
] as const;

export default function DeliveryPolicyPage() {
  return (
    <PageShell intro="Shipping & Delivery" title="Delivery Policy">
      <Row title="Nationwide Delivery">
        <p>
          HeFly offers nationwide delivery across Bangladesh through courier
          services.
        </p>
      </Row>

      <Row title="Delivery Details">
        <ul className="list-disc space-y-2.5 pl-5 marker:text-black">
          {DELIVERY_TERMS.map((item) => (
            <li key={item.label}>
              <strong className="font-bold text-black">{item.label}:</strong>{" "}
              {item.text}
            </li>
          ))}
        </ul>
      </Row>

      <Row title="Order Accuracy">
        <p>
          Please provide accurate contact details and a complete delivery
          address when placing your order.
        </p>
      </Row>
    </PageShell>
  );
}
