import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import {
  buildWhatsappHref,
  SocialLinks,
  WhatsappGlyph,
} from "@/components/layout/social-links";
import { StoreLocationMap } from "@/components/layout/store-location-map";
import { formatBrandWordmark } from "@/lib/api";
import type { CategoryPublicDto, PublicSettingsDto } from "@/lib/contracts";
import { BrandWordmark } from "./brand-wordmark";

const QUICK_LINKS = [
  ["/shop", "Shop All"],
  ["/track-order", "Track Order"],
  ["/about", "About Us"],
  ["/delivery", "Delivery Policy"],
  ["/returns-policy", "Exchange & Returns"],
  ["/privacy", "Privacy Policy"],
  ["/contact", "Contact Us"],
] as const;

export function Footer({
  publicSettings,
}: {
  publicSettings: PublicSettingsDto;
  categories?: CategoryPublicDto[];
}) {
  const contact = publicSettings.shopContact;
  const brand = publicSettings.brand;
  const {
    brandName,
    hotline,
    email,
    address,
    businessHours,
    whatsappNumber,
    whatsappUrl,
  } = contact;
  const displayBrand = formatBrandWordmark(brand?.siteName || brandName);
  const tagline =
    brand?.siteTagline?.trim() || "Premium clothing across Bangladesh.";
  const waHref = buildWhatsappHref(whatsappUrl, whatsappNumber);
  const telHref = hotline ? `tel:${hotline.replace(/[^\d+]/g, "")}` : null;

  return (
    <footer className="mt-12 border-t border-black/15 bg-[#cde3fe] pb-20 text-black md:pb-16">
      <div className="mx-auto max-w-[1320px] px-3 pt-10 sm:px-5">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left / Main Columns */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-12 lg:col-span-8">
            {/* Brand + Tagline + Socials */}
            <div className="space-y-4 sm:col-span-5">
              <Link href="/" prefetch={false} className="inline-block">
                <BrandWordmark
                  name={displayBrand}
                  logoUrl={brand?.footerLogoUrl || brand?.headerLogoUrl}
                  imageClassName="h-7 sm:h-8"
                  className="items-start"
                  subtitle="WEAR BETTER · LIVE BOLDER"
                />
              </Link>
              <p className="text-sm leading-relaxed text-neutral-700">
                {tagline}
              </p>
              <SocialLinks contact={contact} />
            </div>

            {/* Quick Links */}
            <div className="sm:col-span-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-black">
                Quick Links
              </h3>
              <ul className="mt-3 space-y-1 text-sm text-neutral-700">
                {QUICK_LINKS.map(([href, label]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      prefetch={false}
                      className="inline-flex min-h-9 items-center font-medium transition-colors hover:text-black hover:underline"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div className="space-y-3 text-sm text-neutral-700 sm:col-span-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-black">
                Contact &amp; Support
              </h3>
              {telHref && (
                <a
                  href={telHref}
                  className="flex items-start gap-2.5 font-bold text-black hover:underline"
                >
                  <Phone className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} />
                  <span className="tabular-nums">{hotline}</span>
                </a>
              )}
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 font-semibold text-black hover:underline"
                >
                  <WhatsappGlyph className="size-4 shrink-0" />
                  <span>WhatsApp Support</span>
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="flex items-start gap-2.5 break-all hover:text-black hover:underline"
                >
                  <Mail className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} />
                  <span>{email}</span>
                </a>
              )}
              {address && (
                <p className="flex items-start gap-2.5 leading-relaxed">
                  <MapPin className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} />
                  <span>{address}</span>
                </p>
              )}
              {businessHours && (
                <p className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} />
                  <span>{businessHours}</span>
                </p>
              )}
            </div>
          </div>

          {/* Right Side Column: Compact White rounded-2xl VISIT HEFLY Map Card */}
          <div className="lg:col-span-4">
            <StoreLocationMap
              contact={contact}
              heightClass="h-[140px] sm:h-[155px]"
              fallbackCard
            />
          </div>
        </div>

        {/* Bottom Copyright + Payment Badges */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-black/15 pt-5 text-xs text-neutral-700">
          <p>
            &copy; {new Date().getFullYear()} {displayBrand}. All rights
            reserved.
          </p>
          <div className="flex flex-wrap gap-2 font-bold">
            {publicSettings.paymentMethods.codEnabled && (
              <span className="rounded-full border border-black/15 bg-white px-3 py-1 text-black">
                Cash on Delivery
              </span>
            )}
            {publicSettings.paymentMethods.bkashManualEnabled && (
              <span className="rounded-full border border-black/15 bg-white px-3 py-1 text-black">
                bKash Manual
              </span>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
