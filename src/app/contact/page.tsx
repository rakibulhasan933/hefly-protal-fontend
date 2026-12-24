import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import {
  buildWhatsappHref,
  SocialLinks,
  WhatsappGlyph,
} from "@/components/layout/social-links";
import { StoreLocationMap } from "@/components/layout/store-location-map";
import { fetchPublicSettings, formatBrandWordmark } from "@/lib/api";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach HeFly customer hotline, WhatsApp, email, store address, and official social media channels.",
};

export default async function ContactPage() {
  const settings = await fetchPublicSettings();
  const contact = settings.shopContact;
  const displayBrand = formatBrandWordmark(
    settings.brand?.siteName || contact.brandName,
  );
  const waHref = buildWhatsappHref(contact.whatsappUrl, contact.whatsappNumber);
  const hotlineDigits = contact.hotline.replace(/[^\d+]/g, "");

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-3 py-8 sm:px-5 sm:py-12">
      <div className="border-b border-black/15 pb-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-700">
          Customer Care
        </p>
        <h1 className="mt-1 text-3xl font-black uppercase tracking-tight text-black sm:text-4xl">
          Contact {displayBrand}
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {contact.hotline && (
          <a
            href={`tel:${hotlineDigits}`}
            className="space-y-2 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white transition-all duration-300 hover:-translate-y-0.5 hover:border-black hover:shadow-[0_16px_34px_-12px_rgba(0,0,0,0.18)]"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-neutral-600">
              <Phone className="size-4 text-black" strokeWidth={1.9} />
              <span>Customer Hotline</span>
            </div>
            <p className="text-lg font-black text-black tabular-nums">
              {contact.hotline}
            </p>
            <p className="text-xs text-neutral-600">
              Tap to call directly for orders or sizing help.
            </p>
          </a>
        )}

        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="space-y-2 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white transition-all duration-300 hover:-translate-y-0.5 hover:border-black hover:shadow-[0_16px_34px_-12px_rgba(0,0,0,0.18)]"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-neutral-600">
              <WhatsappGlyph className="size-4" />
              <span>WhatsApp</span>
            </div>
            <p className="text-lg font-black text-black tabular-nums">
              {contact.whatsappNumber || "Message on WhatsApp"}
            </p>
            <p className="text-xs text-neutral-600">
              Fast order assistance and size recommendations.
            </p>
          </a>
        )}

        {contact.email && (
          <a
            href={`mailto:${contact.email}`}
            className="space-y-2 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white transition-all duration-300 hover:-translate-y-0.5 hover:border-black hover:shadow-[0_16px_34px_-12px_rgba(0,0,0,0.18)]"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-neutral-600">
              <Mail className="size-4 text-black" strokeWidth={1.9} />
              <span>Support Email</span>
            </div>
            <p className="break-all text-base font-black text-black">
              {contact.email}
            </p>
          </a>
        )}

        <div className="space-y-2 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-neutral-600">
            <MapPin className="size-4 text-black" strokeWidth={1.9} />
            <span>Store / Office Address</span>
          </div>
          <p className="text-sm font-bold leading-relaxed text-black">
            {contact.address}
          </p>
          {contact.businessHours && (
            <p className="inline-flex items-center gap-1.5 pt-1 text-xs text-neutral-600">
              <Clock className="size-3.5 shrink-0" strokeWidth={1.9} />
              <span>{contact.businessHours}</span>
            </p>
          )}
        </div>
      </div>

      <StoreLocationMap
        contact={contact}
        heightClass="h-[220px] sm:h-[260px]"
        fallbackCard
      />

      <div className="space-y-4 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:p-6">
        <h2 className="border-b border-black/10 pb-3 text-sm font-extrabold uppercase tracking-wider text-black">
          Official Social Media
        </h2>
        <SocialLinks contact={contact} variant="labeled" />

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/track-order"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border-[1.5px] border-black bg-black px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
          >
            <span>Track Your Order</span>
            <ArrowRight className="size-4" strokeWidth={1.9} />
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center rounded-xl border border-black/20 bg-white px-5 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:border-black"
          >
            <span>Browse Shop</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
