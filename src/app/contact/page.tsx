import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import {
  buildWhatsappHref,
  SocialLinks,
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
  const displayBrand = formatBrandWordmark(contact.brandName);
  const waHref = buildWhatsappHref(contact.whatsappUrl, contact.whatsappNumber);
  const hotlineDigits = contact.hotline.replace(/[^\d+]/g, "");

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-5 sm:py-12 space-y-6">
      <div className="border-b border-border pb-4">
        <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Customer Care
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight uppercase sm:text-4xl">
          Contact {displayBrand}
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {contact.hotline && (
          <a
            href={`tel:${hotlineDigits}`}
            className="border border-border bg-white p-5 space-y-2 hover:border-black transition-colors"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              <Phone className="size-4" strokeWidth={1.9} />
              <span>Customer Hotline</span>
            </div>
            <p className="text-lg font-black tabular-nums">{contact.hotline}</p>
            <p className="text-xs text-muted-foreground">
              Tap to call directly for orders or sizing help.
            </p>
          </a>
        )}

        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-border bg-white p-5 space-y-2 hover:border-black transition-colors"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              <MessageCircle className="size-4" strokeWidth={1.9} />
              <span>WhatsApp</span>
            </div>
            <p className="text-lg font-black tabular-nums">
              {contact.whatsappNumber || "Message on WhatsApp"}
            </p>
            <p className="text-xs text-muted-foreground">
              Fast order assistance and size recommendations.
            </p>
          </a>
        )}

        {contact.email && (
          <a
            href={`mailto:${contact.email}`}
            className="border border-border bg-white p-5 space-y-2 hover:border-black transition-colors"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              <Mail className="size-4" strokeWidth={1.9} />
              <span>Support Email</span>
            </div>
            <p className="text-base font-black break-all">{contact.email}</p>
          </a>
        )}

        <div className="border border-border bg-white p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
            <MapPin className="size-4" strokeWidth={1.9} />
            <span>Store / Office Address</span>
          </div>
          <p className="text-sm font-bold leading-relaxed">{contact.address}</p>
          {contact.businessHours && (
            <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground pt-1">
              <Clock className="size-3.5 shrink-0" strokeWidth={1.9} />
              <span>{contact.businessHours}</span>
            </p>
          )}
        </div>
      </div>

      <StoreLocationMap
        contact={contact}
        heightClass="h-[200px] sm:h-[220px]"
      />

      <div className="border border-border bg-white p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-extrabold uppercase tracking-wider border-b border-border pb-3">
          Official Social Media
        </h2>
        <SocialLinks contact={contact} variant="labeled" />

        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/track-order"
            className="inline-flex min-h-11 items-center gap-2 border border-black bg-black px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white hover:text-black transition-colors"
          >
            <span>Track Your Order</span>
            <ArrowRight className="size-4" strokeWidth={1.9} />
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center gap-2 border border-border bg-white px-5 text-xs font-bold uppercase tracking-wider hover:border-black transition-colors"
          >
            <span>Browse Shop</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
