import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageShell, Row } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Clean. Timeless. Premium. HeFly is a men's fashion brand focused on quality, comfort, modern design, and timeless style.",
};

const WHY_CHOOSE_ITEMS = [
  {
    label: "Premium Style",
    text: "Modern and refined fashion collections.",
  },
  {
    label: "Comfort",
    text: "Clothing designed with everyday comfort in mind.",
  },
  {
    label: "Timeless Design",
    text: "Styles that remain relevant beyond changing trends.",
  },
  {
    label: "Customer Experience",
    text: "A smooth and reliable shopping experience.",
  },
] as const;

export default function AboutPage() {
  return (
    <PageShell intro="About Us" title="Clean. Timeless. Premium.">
      <Row title="Our Brand">
        <p>
          HeFly is a men&apos;s fashion brand focused on quality, comfort,
          modern design, and timeless style.
        </p>
        <p>
          Our mission is to bring thoughtfully selected fashion collections to
          men in Bangladesh, helping them express their personality and
          confidence through everyday style and special occasions.
        </p>
        <p>
          We believe clothing is more than just appearance. It is a reflection
          of individuality, personal taste, and confidence.
        </p>
      </Row>

      <Row title="Why Choose HeFly?">
        <ul className="list-disc space-y-2.5 pl-5 marker:text-black">
          {WHY_CHOOSE_ITEMS.map((item) => (
            <li key={item.label}>
              <strong className="font-bold text-black">{item.label}:</strong>{" "}
              {item.text}
            </li>
          ))}
        </ul>
        <p className="pt-2 text-base font-extrabold text-black">
          HeFly – Wear Your Confidence.
        </p>
        <div className="pt-2">
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border-[1.5px] border-black bg-black px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
          >
            <span>Explore Collection</span>
            <ArrowRight className="size-4" strokeWidth={1.9} />
          </Link>
        </div>
      </Row>
    </PageShell>
  );
}
