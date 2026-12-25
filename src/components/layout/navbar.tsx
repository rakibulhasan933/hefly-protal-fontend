"use client";

import dynamic from "next/dynamic";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Menu,
  PackageSearch,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { BrandWordmark } from "@/components/layout/brand-wordmark";
import { formatBrandWordmark } from "@/lib/api";
import type { CategoryPublicDto, PublicSettingsDto } from "@/lib/contracts";
import { cn } from "@/lib/utils";

const LazySearchOverlay = dynamic(
  () =>
    import("@/components/layout/navbar-search-overlay").then(
      (m) => m.NavbarSearchOverlay,
    ),
  { ssr: false },
);

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/shop?sort=best_selling", label: "Best Sellers" },
  { href: "/track-order", label: "Track Order" },
  { href: "/contact", label: "Contact" },
];

const UTILITY_BTN =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-black/15 bg-white/70 text-black transition-colors hover:border-black hover:bg-black hover:text-white";

export function Navbar({
  categories,
  brandName,
  brand,
}: {
  categories: CategoryPublicDto[];
  brandName: string;
  brand?: PublicSettingsDto["brand"];
}) {
  const pathname = usePathname();
  const { totalItems, openCart, isSearchOpen, openSearch, closeSearch } =
    useCart();
  const displayBrand = formatBrandWordmark(brand?.siteName || brandName);
  const announcement = brand?.announcementText?.trim() || "";

  const [menuPath, setMenuPath] = React.useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        setScrolled(window.scrollY > 8);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const isActive = (href: string) => !href.includes("?") && pathname === href;

  return (
    <>
      <header
        className={cn(
          "no-print sticky top-0 z-40 w-full transition-colors duration-200",
          scrolled
            ? "border-b border-black/15 bg-[#cde3fe]/95 backdrop-blur-md shadow-xs"
            : "border-b border-black/10 bg-[#cde3fe]",
        )}
      >
        {announcement && (
          <div className="border-b border-black/10 bg-black px-3 py-1.5 text-center text-[11px] font-bold tracking-wide text-white">
            {announcement}
          </div>
        )}

        <div className="relative mx-auto flex h-16 max-w-[1320px] items-center justify-between px-3 sm:px-5 lg:h-[74px]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={cn(UTILITY_BTN, "lg:hidden")}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuPath(menuOpen ? null : pathname)}
            >
              {menuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>
            <button
              type="button"
              className={cn(
                UTILITY_BTN,
                "hidden lg:inline-flex lg:w-auto lg:gap-2 lg:px-3.5",
              )}
              aria-expanded={isSearchOpen}
              onClick={() => (isSearchOpen ? closeSearch() : openSearch())}
            >
              <Search className="size-4" strokeWidth={1.8} />
              <span className="text-xs font-bold uppercase tracking-wider">
                Search
              </span>
            </button>
          </div>

          <Link
            href="/"
            prefetch={false}
            aria-label={displayBrand}
            className="absolute left-1/2 -translate-x-1/2"
          >
            <BrandWordmark
              name={displayBrand}
              logoUrl={brand?.headerLogoUrl}
              imageClassName="h-4 max-w-[126px] sm:h-6 sm:max-w-none"
              className="text-xl sm:text-3xl lg:text-[34px]"
            />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              className={cn(UTILITY_BTN, "lg:hidden")}
              aria-label="Search products"
              aria-expanded={isSearchOpen}
              onClick={() => (isSearchOpen ? closeSearch() : openSearch())}
            >
              <Search className="size-4" strokeWidth={1.8} />
            </button>
            <Link
              href="/track-order"
              prefetch={false}
              aria-label="Track order"
              className={cn(
                UTILITY_BTN,
                "hidden lg:inline-flex lg:w-auto lg:gap-2 lg:px-3.5",
              )}
            >
              <PackageSearch className="size-4" strokeWidth={1.8} />
              <span className="text-xs font-bold uppercase tracking-wider">
                Track Order
              </span>
            </Link>
            <button
              type="button"
              onClick={openCart}
              aria-label={`Cart, ${totalItems} items`}
              className={cn(UTILITY_BTN, "relative")}
            >
              <ShoppingBag className="size-4" strokeWidth={1.8} />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[10px] font-bold text-white tabular-nums ring-2 ring-[#cde3fe]">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden justify-center gap-8 border-t border-black/10 lg:flex"
        >
          {NAV.map((n) => {
            const active = isActive(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                prefetch={false}
                className={cn(
                  "relative py-2.5 text-sm font-bold transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-black after:transition-transform after:duration-200",
                  active
                    ? "text-black after:scale-x-100"
                    : "text-neutral-700 hover:text-black after:scale-x-0 hover:after:scale-x-100",
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-black/15 bg-[#cde3fe] p-3 lg:hidden"
          >
            <div className="overflow-hidden rounded-2xl border border-black/15 bg-white shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  prefetch={false}
                  onClick={() => setMenuPath(null)}
                  className="flex min-h-12 items-center justify-between border-b border-black/10 px-4 text-sm font-bold text-black transition-colors last:border-b-0 hover:bg-[#cde3fe]/45"
                >
                  <span>{n.label}</span>
                  <ArrowRight className="size-4" />
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>

      {isSearchOpen && (
        <LazySearchOverlay
          open={isSearchOpen}
          onClose={closeSearch}
          categories={categories}
        />
      )}
    </>
  );
}
