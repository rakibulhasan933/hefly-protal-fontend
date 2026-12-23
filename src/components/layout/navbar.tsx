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
const ICON_BTN =
  "inline-flex size-11 shrink-0 items-center justify-center hover:bg-[#cde3fe]";

export function Navbar({
  categories,
  brandName,
}: {
  categories: CategoryPublicDto[];
  brandName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, openCart, isSearchOpen, openSearch, closeSearch } =
    useCart();
  const brand = formatBrandWordmark(brandName);

  const [menuPath, setMenuPath] = React.useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [inStock, setInStock] = React.useState(false);
  const [data, setData] = React.useState<SearchSuggestResponseDto | null>(null);
  const [loading, setLoading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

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
      "min-h-9 border px-3 text-xs font-semibold",
      on
        ? "border-black bg-black text-white"
        : "border-neutral-300 bg-white hover:border-black",
    );

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-neutral-300 bg-white">
        {/* Row 1: actions and centered label */}
        <div className="relative mx-auto flex h-16 max-w-[1320px] items-center justify-between px-2 sm:px-5 lg:h-[76px]">
          <div className="flex items-center">
            <button
              type="button"
              className={cn(ICON_BTN, "lg:hidden")}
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
                ICON_BTN,
                "hidden lg:inline-flex lg:w-auto lg:gap-2 lg:px-3",
              )}
              aria-expanded={isSearchOpen}
              onClick={() => (isSearchOpen ? closeSearch() : openSearch())}
            >
              <Search className="size-5" strokeWidth={1.6} />
              <span className="text-sm font-semibold">Search</span>
            </button>
          </div>

          <Link
            href="/"
            aria-label={brand}
            className="absolute left-1/2 -translate-x-1/2"
          >
            <BrandWordmark
              name={brand}
              className="text-base sm:text-xl lg:text-2xl"
            />
          </Link>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className={cn(ICON_BTN, "lg:hidden")}
              aria-label="Search products"
              aria-expanded={isSearchOpen}
              onClick={() => (isSearchOpen ? closeSearch() : openSearch())}
            >
              <Search className="size-5" strokeWidth={1.6} />
            </button>
            <Link
              href="/track-order"
              aria-label="Track order"
              className={cn(ICON_BTN, "hidden lg:inline-flex")}
            >
              <PackageSearch className="size-5" strokeWidth={1.6} />
            </Link>
            <button
              type="button"
              onClick={openCart}
              aria-label={`Cart, ${totalItems} items`}
              className={cn(ICON_BTN, "relative")}
            >
              <ShoppingBag className="size-5" strokeWidth={1.6} />
              {totalItems > 0 && (
                <span className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center bg-black px-1 text-[10px] font-bold text-white tabular-nums">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Row 2: desktop links */}
        <nav
          aria-label="Primary navigation"
          className="hidden justify-center gap-10 border-t border-neutral-200 lg:flex"
        >
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "border-b-2 py-3 text-sm font-semibold",
                isActive(n.href)
                  ? "border-black"
                  : "border-transparent text-neutral-600 hover:border-black hover:text-black",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-neutral-200 bg-white px-4 lg:hidden"
          >
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setMenuPath(null)}
                className="flex min-h-12 items-center justify-between border-b border-neutral-200 text-sm font-bold last:border-b-0"
              >
                {n.label}
                <ArrowRight className="size-4" />
              </Link>
            ))}
          </nav>
        )}

        {isSearchOpen && (
          <div
            role="dialog"
            aria-label="Search products"
            className="absolute inset-x-0 top-full max-h-[75vh] overflow-y-auto border-y border-neutral-300 bg-white"
          >
            <div className="mx-auto max-w-3xl p-4">
              <form
                className="flex items-center gap-2 border-b-2 border-black"
                onSubmit={(e) => {
                  e.preventDefault();
                  closeSearch();
                  router.push(resultsHref);
                }}
              >
                <Search className="size-5 shrink-0" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search shirt, hoodie, panjabi..."
                  aria-label="Search products"
                  autoComplete="off"
                  className="min-h-12 w-full bg-transparent px-2 outline-none"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className={ICON_BTN}
                >
                  <X className="size-5" />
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
                  <span className="text-neutral-500">Popular</span>
                  {popular.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setQuery(t)}
                      className="min-h-8 px-2 font-semibold underline underline-offset-4"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}

              <p className="mt-3 text-xs text-neutral-500" aria-live="polite">
                {loading ? "Searching..." : `${results.length} items`}
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {results.map((p) => (
                  <Link
                    key={p.id}
                    href={`/product/${p.slug}`}
                    onClick={closeSearch}
                    className="flex items-center gap-3 border border-neutral-200 p-2 hover:border-black"
                  >
                    <span className="relative h-16 w-14 shrink-0 overflow-hidden">
                      <ShopImage
                        src={p.primaryImageUrl}
                        alt={p.primaryImageAlt || p.name}
                        fill
                        sizes="56px"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        {p.name}
                      </span>
                      <span className="text-xs font-bold tabular-nums">
                        {formatBdtPaisa(p.basePrice)}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
              {!loading && results.length === 0 && (
                <p className="py-4 text-center text-sm">
                  Nothing found. Try another word or clear filters.
                </p>
              )}

              <Link
                href={resultsHref}
                onClick={closeSearch}
                className="mt-3 flex min-h-11 items-center justify-between bg-black px-4 text-sm font-bold text-white"
              >
                View all in Shop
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
          className="fixed inset-0 z-30 bg-black/25"
        />
      )}
    </>
  );
}
