import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { CategoryPublicDto, PublicSettingsDto } from "@/lib/contracts";

export function Footer({
  publicSettings,
  categories,
}: {
  publicSettings: PublicSettingsDto;
  categories: CategoryPublicDto[];
}) {
  const { brandName, hotline, email, address } = publicSettings.shopContact;
  const visibleCats = categories.slice(0, 5);

  return (
    <footer className="border-t border-border bg-background pb-20 md:pb-8">
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand + Phase 1 payment badges */}
          <div>
            <Link
              href="/"
              className="text-2xl font-black tracking-[-0.04em] uppercase"
            >
              {brandName}
            </Link>
            <p className="mt-2 text-xs text-muted-foreground">
              Premium clothing across Bangladesh.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {publicSettings.paymentMethods.codEnabled && (
                <span className="border border-border bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
                  COD
                </span>
              )}
              {publicSettings.paymentMethods.bkashManualEnabled && (
                <span className="border border-border bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
                  bKash Manual
                </span>
              )}
            </div>
          </div>

          {/* Shop links */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.12em]">
              Shop
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/shop" className="hover:underline">
                  All Products
                </Link>
              </li>
              {visibleCats.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                    className="hover:underline"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help links */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.12em]">
              Help
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/track" className="hover:underline">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:underline">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/delivery" className="hover:underline">
                  Delivery Policy
                </Link>
              </li>
              <li>
                <Link href="/returns-policy" className="hover:underline">
                  Exchange &amp; Returns
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:underline">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.12em]">
              Contact
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              {hotline && (
                <li>
                  <a
                    href={`tel:${hotline.replace(/[^\d+]/g, "")}`}
                    className="inline-flex items-center gap-2 hover:underline"
                  >
                    <Phone className="size-4 shrink-0" strokeWidth={1.9} />
                    <span>{hotline}</span>
                  </a>
                </li>
              )}
              {email && (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2 hover:underline"
                  >
                    <Mail className="size-4 shrink-0" strokeWidth={1.9} />
                    <span>{email}</span>
                  </a>
                </li>
              )}
              {address && (
                <li className="inline-flex items-start gap-2 text-muted-foreground">
                  <MapPin className="mt-0.5 size-4 shrink-0" strokeWidth={1.9} />
                  <span>{address}</span>
                </li>
              )}
              <li className="inline-flex items-center gap-2 text-muted-foreground">
                <Clock className="size-4 shrink-0" strokeWidth={1.9} />
                <span>Daily, 9am–10pm</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            &copy; {new Date().getFullYear()} {brandName}. All rights reserved.
          </span>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:underline">
              About
            </Link>
            <Link href="/delivery" className="hover:underline">
              Delivery
            </Link>
            <Link href="/returns-policy" className="hover:underline">
              Returns
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
