import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageShell, Row } from "@/components/layout/page-shell";
import { fetchPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "About Us",
  description: "About Hefly — everyday menswear built in Dhaka.",
};

export default async function AboutPage() {
  const { shopContact } = await fetchPublicSettings();
  return (
    <PageShell
      title="Tailored essentials built in Dhaka"
      intro={`About ${shopContact.brandName}`}
    >
      <Row title="What we make">
        <p>
          {shopContact.brandName} designs small-batch clothing made for everyday
          wear across Bangladesh: breathable cottons, structured outerwear, and
          consistent sizing without guesswork.
        </p>
      </Row>
      <Row title="How we deliver">
        <p>
          Every order ships directly from Dhaka with Cash on Delivery and bKash
          Manual options, backed by a 7-day size exchange guarantee.
        </p>
      </Row>
      <Row title="Find us">
        <p>{shopContact.address}</p>
        <p className="font-bold">{shopContact.hotline}</p>
        <Link
          href="/shop"
          className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-black px-6 text-sm font-bold text-white hover:bg-black/80"
        >
          Explore collection <ArrowRight className="size-4" />
        </Link>
      </Row>
    </PageShell>
  );
}
