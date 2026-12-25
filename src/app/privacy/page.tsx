import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageShell, Row } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "At HeFly, we respect your privacy and are committed to protecting your personal information.",
};

const COLLECTED_INFO = [
  "Full Name",
  "Mobile Number",
  "Delivery Address",
  "Order Details",
] as const;

export default function PrivacyPage() {
  return (
    <PageShell intro="Your Privacy" title="Privacy Policy">
      <Row title="Our Commitment">
        <p>
          At HeFly, we respect your privacy and are committed to protecting your
          personal information.
        </p>
      </Row>

      <Row title="Information We Collect">
        <p>When you place an order, we collect:</p>
        <ul className="list-disc space-y-2 pl-5 marker:text-black">
          {COLLECTED_INFO.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Row>

      <Row title="How We Use Your Information">
        <p>
          Your information is used to confirm orders, arrange deliveries,
          provide customer support, and improve your shopping experience.
        </p>
        <p>
          We may share necessary information with courier services and relevant
          service providers to complete your order.
        </p>
        <p>HeFly does not sell your personal information to third parties.</p>
        <p>
          We take reasonable measures to protect your information against
          unauthorized access or misuse.
        </p>
      </Row>

      <Row title="Privacy Support">
        <p>
          For privacy-related questions, please contact our Customer Support
          Team.
        </p>
        <p className="pt-1 text-base font-extrabold text-black">
          HeFly – Your Trust Matters.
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
