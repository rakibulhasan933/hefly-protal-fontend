import Link from "next/link";
import {
  ArrowUpRight,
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
import { formatBrandWordmark } from "@/lib/api";
import type { CategoryPublicDto, PublicSettingsDto } from "@/lib/contracts";
import { BrandWordmark } from "./brand-wordmark";

const LINKS = {
  Shop: [
    ["/shop", "All Products"],
    ["/shop?sort=newest", "New Arrivals"],
    ["/shop?sort=best_selling", "Best Sellers"],
    ["/shop?sort=biggest_discount", "Hot Deals"],
  ],
  Help: [
    ["/about", "About"],
    ["/track-order", "Track Order"],
    ["/delivery", "Delivery Policy"],
    ["/returns-policy", "Exchange & Returns"],
    ["/privacy", "Privacy Policy"],
  ],
};

export function Footer({
  publicSettings,
}: {
  publicSettings: PublicSettingsDto;
  categories?: CategoryPublicDto[];
}) {
  const contact = publicSettings.shopContact;
  const {
    brandName,
    hotline,
    email,
    address,
    businessHours,
    whatsappNumber,
    whatsappUrl,
  } = contact;
  const displayBrand = formatBrandWordmark(brandName);
  const waHref = buildWhatsappHref(whatsappUrl, whatsappNumber);
  const channels = [
    hotline
      ? {
          label: "Call us",
          value: hotline,
          href: `tel:${hotline.replace(/[^\d+]/g, "")}`,
          Icon: Phone,
        }
      : null,
    waHref
      ? {
          label: "WhatsApp",
          value: whatsappNumber || "Chat with us",
          href: waHref,
          Icon: MessageCircle,
        }
      : null,
    email
      ? { label: "Email", value: email, href: `mailto:${email}`, Icon: Mail }
      : null,
  ].filter((c) => c !== null);

  return (
    <footer className="mt-10">
      <section
        id="contact"
        className="mx-auto max-w-[1320px] px-3 pb-10 sm:px-5"
      >
        <div className="grid border border-neutral-300 bg-white lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col items-start justify-center gap-4 border-b border-neutral-300 p-6 sm:p-10 lg:border-r lg:border-b-0">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              Contact &amp; Support
            </h2>
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center bg-black px-6 text-sm font-bold text-white hover:bg-black/85"
            >
              Open contact page
            </Link>
          </div>
          <ul className="divide-y divide-neutral-200">
            {channels.map(({ label, value, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(label === "WhatsApp"
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="group flex items-center gap-4 px-6 py-5 transition-colors hover:bg-[#cde3fe] sm:px-8"
                >
                  <Icon className="size-5 shrink-0" strokeWidth={1.5} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs opacity-60">{label}</span>
                    <span className="block break-all text-base font-bold tabular-nums sm:text-lg">
                      {value}
                    </span>
                  </span>
                  <ArrowUpRight className="size-5 shrink-0" strokeWidth={1.5} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="border-t border-neutral-300 bg-white pb-20 text-black md:pb-8">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="flex flex-col items-center gap-4 border-b border-neutral-200 py-12 text-center">
            <Link href="/" className="inline-block">
              <BrandWordmark
                name={displayBrand}
                className="text-3xl sm:text-5xl"
              />
            </Link>
            <p className="text-sm text-neutral-600">
              Premium clothing across Bangladesh.
            </p>
            <SocialLinks contact={contact} />
          </div>

          <div className="grid grid-cols-2 gap-8 py-10 lg:grid-cols-4">
            {Object.entries(LINKS).map(([title, links]) => (
              <div key={title}>
                <h3 className="text-sm font-bold">{title}</h3>
                <ul className="mt-2 text-sm text-neutral-600">
                  {links.map(([href, label]) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="inline-flex min-h-9 items-center hover:text-black hover:underline"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 text-sm text-neutral-600">
              <h3 className="font-bold text-black">Visit us</h3>
              {address && (
                <p className="mt-3 flex gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0" />
                  {address}
                </p>
              )}
              {businessHours && (
                <p className="mt-2 flex gap-2">
                  <Clock className="mt-0.5 size-4 shrink-0" />
                  {businessHours}
                </p>
              )}
              <StoreLocationMap
                contact={contact}
                heightClass="h-[180px]"
                className="mt-4"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-5 text-xs text-neutral-500">
            <p>
              &copy; {new Date().getFullYear()} {displayBrand}. All rights
              reserved.
            </p>
            <div className="flex gap-2 font-bold">
              {publicSettings.paymentMethods.codEnabled && (
                <span className="border border-neutral-300 px-2.5 py-1">
                  COD
                </span>
              )}
              {publicSettings.paymentMethods.bkashManualEnabled && (
                <span className="border border-neutral-300 px-2.5 py-1">
                  bKash Manual
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
