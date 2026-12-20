import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchPublicSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "About Us",
  description: "About Hefly — everyday menswear built in Dhaka.",
};

export default async function AboutPage() {
  const settings = await fetchPublicSettings();

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-5 sm:py-12 space-y-6">
      <div className="border-b border-border pb-4">
        <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          About {settings.shopContact.brandName}
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight uppercase sm:text-4xl">
          Tailored Essentials Built in Dhaka
        </h1>
      </div>

      <div className="border border-border bg-white p-6 sm:p-8 space-y-4 text-sm leading-relaxed">
        <p>
          {settings.shopContact.brandName} designs small-batch clothing made for
          everyday wear across Bangladesh — breathable cottons, structured
          outerwear, and consistent sizing without guesswork.
        </p>
        <p>
          Every order ships directly from Dhaka with Cash on Delivery and
          bKash Manual options, backed by a 7-day size exchange guarantee.
        </p>

        <div className="grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Hotline
            </p>
            <p className="mt-1 font-bold">{settings.shopContact.hotline}</p>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Studio Address
            </p>
            <p className="mt-1 font-bold">{settings.shopContact.address}</p>
          </div>
        </div>

        <div className="pt-2">
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center gap-2 bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          >
            <span>Explore Collection</span>
            <ArrowRight className="size-4" strokeWidth={1.9} />
          </Link>
        </div>
      </div>
    </div>
  );
}
