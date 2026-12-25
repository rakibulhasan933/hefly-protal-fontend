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
  ["/returns-policy", "Exchange & Return Policy"],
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
    brand?.siteTagline?.trim() || "WEAR BETTER · LIVE BOLDER";
  const description =
    "Everyday menswear for Bangladeshi men — quality fabric, right fit, Cash on Delivery all over Bangladesh.";
  const waHref = buildWhatsappHref(whatsappUrl, whatsappNumber);
  const telHref = hotline ? `tel:${hotline.replace(/[^\d+]/g, "")}` : null;
  const siteHost = (() => {
    const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
    if (!raw) return "hefly.shop";
    try {
      return new URL(raw).hostname || "hefly.shop";
    } catch {
      return "hefly.shop";
    }
  })();

  return (
    <footer className="no-print site-footer mt-12 border-t border-black/15 bg-[#cde3fe] pb-20 text-black md:pb-16">
      <div className="mx-auto max-w-[1320px] px-3 pt-10 sm:px-5">
        <div className="grid grid-cols-1 gap-7 md:grid-cols-12 md:items-start">
          {/* Block 1: Brand + Tagline + Intro + Socials */}
          <div className="order-1 text-center md:col-span-5 md:text-left lg:col-span-3">
            <Link
              href="/"
              prefetch={false}
              className="inline-flex justify-center md:justify-start"
            >
              <BrandWordmark
                name={displayBrand}
                logoUrl={brand?.footerLogoUrl || brand?.headerLogoUrl}
                imageClassName="h-7 sm:h-7"
                className="items-center md:items-start"
                splitAccentOnMobile
              />
            </Link>
            <p className="mt-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-black">
              {tagline}
            </p>
            <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-neutral-700 md:mx-0 md:max-w-none">
              {description}
            </p>
            <SocialLinks
              contact={contact}
              responsiveFooter
              className="mt-5 justify-center md:justify-start"
            />
          </div>

          {/* Block 2 (mobile order 3) / Desktop Quick Links */}
          <div className="order-3 border-t border-black/10 pt-5 text-center md:order-2 md:col-span-3 md:border-t-0 md:pt-0 md:text-left lg:col-span-2">
            <h3 className="hidden text-xs font-extrabold uppercase tracking-wider text-black md:block">
              Quick Links
            </h3>
            <ul className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2 text-xs font-semibold text-neutral-800 md:mt-3 md:block md:space-y-1 md:text-sm md:font-medium md:text-neutral-700">
              {QUICK_LINKS.map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={false}
                    className="inline-flex min-h-9 items-center transition-colors hover:text-black hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Block 3 (mobile order 2) / Desktop Contact & Support */}
          <div className="order-2 mt-1 text-center md:order-3 md:col-span-4 md:mt-0 md:text-left lg:col-span-3">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-black md:tracking-wider">
              <span className="md:hidden">Contact</span>
              <span className="hidden md:inline">Contact &amp; Support</span>
            </h3>
            <div className="mt-2.5 flex flex-col items-center space-y-1.5 text-sm text-neutral-800 md:mt-3 md:items-start md:space-y-3 md:text-neutral-700">
              {address && (
                <p className="flex items-start justify-center gap-2 leading-relaxed md:justify-start">
                  <MapPin
                    className="mt-0.5 hidden size-4 shrink-0 md:inline-block"
                    strokeWidth={1.8}
                  />
                  <span>{address}</span>
                </p>
              )}
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-semibold text-black hover:underline"
                >
                  <WhatsappGlyph className="size-4 shrink-0" />
                  <span className="md:hidden">
                    WhatsApp: {whatsappNumber}
                  </span>
                  <span className="hidden md:inline">WhatsApp Support</span>
                </a>
              )}
              {telHref && (
                <a
                  href={telHref}
                  className="inline-flex items-start gap-2 font-bold text-black hover:underline"
                >
                  <Phone
                    className="mt-0.5 hidden size-4 shrink-0 md:inline-block"
                    strokeWidth={1.8}
                  />
                  <span className="tabular-nums">{hotline}</span>
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-start gap-2 break-all hover:text-black hover:underline"
                >
                  <Mail
                    className="mt-0.5 hidden size-4 shrink-0 md:inline-block"
                    strokeWidth={1.8}
                  />
                  <span>{email}</span>
                </a>
              )}
              <Link
                href="/"
                prefetch={false}
                className="font-medium text-neutral-800 hover:text-black hover:underline md:hidden"
              >
                {siteHost}
              </Link>
              {businessHours && (
                <p className="hidden items-start gap-2 md:flex">
                  <Clock
                    className="mt-0.5 size-4 shrink-0"
                    strokeWidth={1.8}
                  />
                  <span>{businessHours}</span>
                </p>
              )}
            </div>
          </div>

          {/* Block 4: Single StoreLocationMap (NEVER duplicated in DOM) */}
          <div className="order-4 mx-auto w-full max-w-md md:col-span-12 md:max-w-none lg:col-span-4">
            <StoreLocationMap
              contact={contact}
              heightClass="h-[140px] sm:h-[155px]"
              fallbackCard
              mobileHideWhenDisabled
            />
          </div>
        </div>

        {/* Bottom Copyright + Payment Badges */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-black/15 pt-5 text-center text-xs text-neutral-700 md:flex-row md:text-left">
          <p>
            &copy; {new Date().getFullYear()} {displayBrand}. All rights
            reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-2 font-bold md:justify-end">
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
