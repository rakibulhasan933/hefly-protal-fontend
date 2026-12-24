"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
import { ShopImage } from "@/components/shop/shop-image";
import { formatBrandWordmark, shopProxyFetch } from "@/lib/api";
import {
  formatBdtPaisa,
  type CategoryPublicDto,
  type PublicSettingsDto,
  type SearchSuggestResponseDto,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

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
  const router = useRouter();
  const { totalItems, openCart, isSearchOpen, openSearch, closeSearch } =
    useCart();
  const displayBrand = formatBrandWordmark(brand?.siteName || brandName);
  const announcement = brand?.announcementText?.trim() || "";

  const [menuPath, setMenuPath] = React.useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const [scrolled, setScrolled] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [inStock, setInStock] = React.useState(false);
  const [data, setData] = React.useState<SearchSuggestResponseDto | null>(null);
  const [loading, setLoading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    if (!isSearchOpen) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeSearch();
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [isSearchOpen, closeSearch]);

  const params = () => {
    const sp = new URLSearchParams();
    if (query.trim()) sp.set("q", query.trim());
    if (category) sp.set("category", category);
    if (inStock) sp.set("inStock", "true");
    return sp;
  };

  React.useEffect(() => {
    if (!isSearchOpen) return;
    let active = true;
    const t = window.setTimeout(async () => {
      setLoading(true);
      try {
        const sp = params();
        sp.set("limit", "8");
        const res = await shopProxyFetch<SearchSuggestResponseDto>(
          `/search/suggest?${sp}`,
        );
        if (active) setData(res);
      } catch {
        if (active) setData({ items: [], popularQueries: [] });
      } finally {
        if (active) setLoading(false);
      }
    }, 240);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSearchOpen, query, category, inStock]);

  const qs = params().toString();
  const resultsHref = qs ? `/shop?${qs}` : "/shop";
  const results = data?.items ?? [];
  const popular = data?.popularQueries?.length
    ? data.popularQueries
    : ["Jacket", "Panjabi", "Shirt", "Hoodie", "Tee"];
  const isActive = (href: string) => !href.includes("?") && pathname === href;

  const chip = (on: boolean) =>
    cn(
      "min-h-9 rounded-xl border px-3 text-xs font-bold transition-colors",
      on
        ? "border-black bg-black text-white"
        : "border-black/15 bg-white text-black hover:border-black",
    );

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

        {/* Row 1: utility actions and centered wordmark/logo */}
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

        {/* Row 2: desktop links with animated underline */}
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

        {/* Mobile Drawer */}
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

        {/* Instant Search Dropdown */}
        {isSearchOpen && (
          <div
            role="dialog"
            aria-label="Search products"
            className="absolute inset-x-0 top-full max-h-[78vh] overflow-y-auto px-3 pt-2 pb-4 sm:px-5"
          >
            <div className="mx-auto max-w-3xl rounded-2xl border border-black/15 bg-white p-4 shadow-[0_20px_44px_-14px_rgba(0,0,0,0.22)] ring-1 ring-inset ring-white sm:p-5">
              <form
                className="flex items-center gap-2 rounded-xl border border-black/20 bg-neutral-50 px-3 focus-within:border-black"
                onSubmit={(e) => {
                  e.preventDefault();
                  closeSearch();
                  router.push(resultsHref);
                }}
              >
                <Search className="size-4 shrink-0 text-neutral-600" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search shirt, hoodie, panjabi..."
                  aria-label="Search products"
                  autoComplete="off"
                  className="min-h-11 w-full bg-transparent text-sm text-black outline-none placeholder:text-neutral-500"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="inline-flex size-9 items-center justify-center rounded-lg text-black hover:bg-black/5"
                >
                  <X className="size-4" />
                </button>
              </form>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className={chip(!category)}
                  onClick={() => setCategory("")}
                >
                  All
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={chip(category === c.slug)}
                    onClick={() =>
                      setCategory(category === c.slug ? "" : c.slug)
                    }
                  >
                    {c.name}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={inStock}
                  className={cn(chip(inStock), "ml-auto")}
                  onClick={() => setInStock(!inStock)}
                >
                  In stock only
                </button>
              </div>

              {!query.trim() && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-neutral-600">Popular:</span>
                  {popular.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setQuery(t)}
                      className="min-h-8 rounded-lg px-2 font-bold text-black underline underline-offset-4 hover:bg-[#cde3fe]/50"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}

              <p className="mt-3 text-xs font-medium text-neutral-600" aria-live="polite">
                {loading ? "Searching..." : `${results.length} items`}
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {results.map((p) => (
                  <Link
                    key={p.id}
                    href={`/product/${p.slug}`}
                    prefetch={false}
                    onClick={closeSearch}
                    className="flex items-center gap-3 rounded-xl border border-black/15 bg-white p-2 transition-colors hover:border-black"
                  >
                    <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
                      <ShopImage
                        src={p.primaryImageUrl}
                        alt={p.primaryImageAlt || p.name}
                        fill
                        quality={65}
                        sizes="56px"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-black">
                        {p.name}
                      </span>
                      <span className="text-xs font-extrabold text-black tabular-nums">
                        {formatBdtPaisa(p.basePrice)}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
              {!loading && results.length === 0 && (
                <p className="py-4 text-center text-sm text-neutral-600">
                  Nothing found. Try another word or clear filters.
                </p>
              )}

              <Link
                href={resultsHref}
                prefetch={false}
                onClick={closeSearch}
                className="mt-4 flex min-h-11 items-center justify-between rounded-xl border-[1.5px] border-black bg-black px-4 text-sm font-bold text-white transition-colors hover:bg-white hover:text-black"
              >
                <span>View all in Shop</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {isSearchOpen && (
        <div
          aria-hidden="true"
          onClick={closeSearch}
          className="no-print fixed inset-0 z-30 bg-black/30 backdrop-blur-[1px]"
        />
      )}
    </>
  );
}
