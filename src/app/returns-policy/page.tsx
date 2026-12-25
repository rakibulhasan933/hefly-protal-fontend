import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageShell, Row } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "Exchange & Return Policy",
  description:
    "HeFly offers a 7-day Exchange Policy from the date of receiving your order.",
};

const EXCHANGE_CONDITIONS = [
  "Products must be unused, unwashed, and in their original condition.",
  "Original tags and packaging must remain intact.",
  "Used, damaged, or altered products are not eligible for exchange.",
  "Wrong or defective products may qualify for an exchange or return after verification.",
  "Exchanges are subject to product availability.",
  "Applicable delivery charges will be communicated before processing.",
] as const;

export default function ReturnsPolicyPage() {
  return (
    <PageShell intro="Returns & Exchanges" title="Exchange & Return Policy">
      <Row title="7-Day Exchange Policy">
        <p>
          HeFly offers a 7-day Exchange Policy from the date of receiving your
          order.
        </p>
        <ul className="list-disc space-y-2.5 pl-5 marker:text-black">
          {EXCHANGE_CONDITIONS.map((condition) => (
            <li key={condition}>{condition}</li>
          ))}
        </ul>
      </Row>

      <Row title="Customer Support">
        <p>
          Please contact our Customer Support Team with your order number before
          returning or exchanging any product.
        </p>
        <div className="pt-2">
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border-[1.5px] border-black bg-black px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
          >
            <span>Contact Support</span>
            <ArrowRight className="size-4" strokeWidth={1.9} />
          </Link>
        </div>
      </Row>
    </PageShell>
  );
}
