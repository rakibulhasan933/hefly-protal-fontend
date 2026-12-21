"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useCart } from "@/components/cart/cart-provider";
import { shopProxyFetch } from "@/lib/api";
import {
  formatBdtPaisa,
  type CategoryPublicDto,
  type ProductCardDto,
  type SearchSuggestResponseDto,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const clean = query.trim();
  if (!clean) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(clean.toLowerCase());
  if (idx === -1) return <>{text}</>;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + clean.length);
  const after = text.slice(idx + clean.length);
  return (
    <>
      {before}
      <mark className="bg-background px-0.5 font-bold text-foreground">
        {match}
      </mark>
      {after}
    </>
  );
}

export function Navbar({
  categories,
  brandName,
}: {
  categories: CategoryPublicDto[];
  brandName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const firstName = user ? user.name.trim().split(/\s+/)[0] : null;
  const {
    totalItems,
    wishlist,
    openCart,
    isSearchOpen,
    openSearch,
    closeSearch,
  } = useCart();

  const [scrolled, setScrolled] = React.useState(false);
  const [mobileMenuPath, setMobileMenuPath] = React.useState<string | null>(null);
  const mobileMenuOpen = mobileMenuPath === pathname;

  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("");
  const [inStockOnly, setInStockOnly] = React.useState(false);
  const [suggestData, setSuggestData] =
    React.useState<SearchSuggestResponseDto | null>(null);
  const [searchLoading, setSearchLoading] = React.useState(false);

  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    if (!isSearchOpen) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isSearchOpen, closeSearch]);

  React.useEffect(() => {
    if (!isSearchOpen) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      setSearchLoading(true);
      try {
        const sp = new URLSearchParams();
        if (searchQuery.trim()) sp.set("q", searchQuery.trim());
        if (selectedCategory) sp.set("category", selectedCategory);
        if (inStockOnly) sp.set("inStock", "true");
        sp.set("limit", "8");

        const res = await shopProxyFetch<SearchSuggestResponseDto>(
          `/search/suggest?${sp.toString()}`,
        );
        if (active) setSuggestData(res);
      } catch {
        if (active) setSuggestData({ items: [], popularQueries: [] });
      } finally {
        if (active) setSearchLoading(false);
      }
    }, 240);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [isSearchOpen, searchQuery, selectedCategory, inStockOnly]);

  const buildShopResultsHref = () => {
    const sp = new URLSearchParams();
    if (searchQuery.trim()) sp.set("q", searchQuery.trim());
    if (selectedCategory) sp.set("category", selectedCategory);
    if (inStockOnly) sp.set("inStock", "true");
    const qs = sp.toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  const handleSubmitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const href = buildShopResultsHref();
    closeSearch();
    router.push(href);
  };

  const results: ProductCardDto[] = suggestData?.items ?? [];
  const popularQueries =
    suggestData?.popularQueries && suggestData.popularQueries.length > 0
      ? suggestData.popularQueries
      : ["Jacket", "Panjabi", "Shirt", "Hoodie", "Tee"];

  const navItems = [
    { href: "/", label: "HOME" },
    { href: "/shop", label: "SHOP" },
    { href: "/shop?sort=best_selling", label: "BEST SELLERS" },
    { href: "/track", label: "TRACK ORDER" },
    { href: "/about", label: "ABOUT" },
  ];

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-200",
          scrolled ? "pt-1.5 px-2 sm:px-4" : "pt-3 px-3 sm:px-5",
        )}
      >
        <div
          className={cn(
            "relative mx-auto max-w-[1320px] border border-border bg-white/90 backdrop-blur-md transition-all duration-200",
            scrolled ? "h-14" : "h-16",
          )}
        >
          <div className="flex h-full items-center justify-between px-3 sm:px-5">
            {/* Mobile burger */}
            <div className="flex items-center gap-1 lg:hidden">
              <button
                type="button"
                onClick={() =>
                  setMobileMenuPath((prev) => (prev === pathname ? null : pathname))
                }
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className="inline-flex size-11 items-center justify-center hover:bg-muted"
              >
                {mobileMenuOpen ? (
                  <X className="size-5" strokeWidth={1.9} />
                ) : (
                  <Menu className="size-5" strokeWidth={1.9} />
                )}
              </button>
            </div>

            {/* Desktop left nav links */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-5"
            >
              {navItems.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href.split("?")[0];
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "text-xs font-bold tracking-[0.08em] uppercase transition-colors hover:text-foreground",
                      active
                        ? "text-foreground underline underline-offset-8 decoration-2"
                        : "text-muted-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Centered brand wordmark on desktop + mobile */}
            <Link
              href="/"
              className="lg:absolute lg:left-1/2 lg:-translate-x-1/2 text-xl sm:text-2xl font-black tracking-[-0.04em] uppercase"
            >
              {brandName}
            </Link>

            {/* Right icon actions */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => (isSearchOpen ? closeSearch() : openSearch())}
                aria-label="Search products"
                aria-expanded={isSearchOpen}
                className="inline-flex size-11 items-center justify-center hover:bg-muted"
              >
                <Search className="size-5" strokeWidth={1.9} />
              </button>

              <Link
                href="/wishlist"
                aria-label="Wishlist"
                className="relative inline-flex size-11 items-center justify-center hover:bg-muted"
              >
                <Heart className="size-5" strokeWidth={1.9} />
                {wishlist.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 inline-flex min-w-4 h-4 items-center justify-center bg-primary px-1 text-[10px] font-bold text-primary-foreground tabular-nums">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link
                href="/account"
                aria-label="Account"
                className="hidden sm:inline-flex min-h-11 items-center gap-1.5 px-2.5 hover:bg-muted"
              >
                <User className="size-5 shrink-0" strokeWidth={1.9} />
                {firstName && (
                  <span className="max-w-24 truncate text-xs font-bold uppercase tracking-wider">
                    {firstName}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={openCart}
                aria-label="Cart"
                className="relative inline-flex min-h-11 items-center gap-1.5 bg-primary px-3 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
              >
                <ShoppingBag className="size-4" strokeWidth={1.9} />
                <span className="hidden sm:inline">Cart</span>
                {totalItems > 0 && (
                  <span className="inline-flex min-w-5 h-5 items-center justify-center bg-white px-1 text-[11px] font-extrabold text-foreground tabular-nums">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile expandable menu */}
          {mobileMenuOpen && (
            <div className="border-t border-border bg-white px-4 py-3 lg:hidden">
              <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                {[
                  ...navItems,
                  {
                    href: "/account",
                    label: firstName ? `MY ACCOUNT (${firstName})` : "MY ACCOUNT",
                  },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuPath(null)}
                    className="flex min-h-11 items-center justify-between border-b border-border/60 px-1 text-xs font-bold tracking-wider uppercase last:border-b-0"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="size-4" strokeWidth={1.9} />
                  </Link>
                ))}
              </nav>
            </div>
          )}

          {/* Dropdown Search Panel */}
          {isSearchOpen && (
            <div
              role="dialog"
              aria-label="Search products"
              className="absolute inset-x-0 top-full z-50 mt-2 border border-border bg-white p-4 sm:p-5"
            >
              <form onSubmit={handleSubmitSearch} className="flex items-center gap-2">
                <div className="relative flex flex-1 items-center border border-input bg-white">
                  <Search
                    className="ml-3 size-4 shrink-0 text-muted-foreground"
                    strokeWidth={1.9}
                  />
                  <input
                    ref={inputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search shirt, hoodie, panjabi..."
                    aria-label="Search products"
                    autoComplete="off"
                    className="min-h-11 w-full bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="inline-flex size-10 items-center justify-center text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-4" strokeWidth={1.9} />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="inline-flex size-11 shrink-0 items-center justify-center border border-border hover:bg-muted"
                >
                  <X className="size-4" strokeWidth={1.9} />
                </button>
              </form>

              {/* Category + In Stock Filters ONLY (no price filter) */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("")}
                  className={cn(
                    "min-h-9 border px-3 text-xs font-semibold uppercase tracking-wide transition-colors",
                    selectedCategory === ""
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-white text-foreground hover:bg-muted",
                  )}
                >
                  All
                </button>

                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setSelectedCategory((prev) =>
                        prev === cat.slug ? "" : cat.slug,
                      )
                    }
                    className={cn(
                      "min-h-9 border px-3 text-xs font-semibold uppercase tracking-wide transition-colors",
                      selectedCategory === cat.slug
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-white text-foreground hover:bg-muted",
                    )}
                  >
                    {cat.name}
                  </button>
                ))}

                <button
                  type="button"
                  aria-pressed={inStockOnly}
                  onClick={() => setInStockOnly((v) => !v)}
                  className={cn(
                    "min-h-9 border px-3 text-xs font-semibold uppercase tracking-wide transition-colors ml-auto",
                    inStockOnly
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-white text-foreground hover:bg-muted",
                  )}
                >
                  In stock only
                </button>
              </div>

              {/* Popular suggestions when query is empty */}
              {searchQuery.trim() === "" && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Popular:
                  </span>
                  {popularQueries.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearchQuery(term)}
                      className="inline-flex min-h-8 items-center gap-1 border border-border px-2.5 text-xs font-medium hover:bg-muted"
                    >
                      <span>{term}</span>
                      <ArrowUpRight className="size-3" strokeWidth={1.9} />
                    </button>
                  ))}
                </div>
              )}

              {/* Meta header */}
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="font-bold uppercase tracking-wider">
                  {searchQuery.trim() ? "Matching products" : "Trending"}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {searchLoading
                    ? "Searching..."
                    : `${results.length} item${results.length === 1 ? "" : "s"}`}
                </span>
              </div>

              {/* Live Results */}
              {results.length > 0 ? (
                <div className="mt-2 grid max-h-80 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                  {results.map((item) => (
                    <Link
                      key={item.id}
                      href={`/product/${item.slug}`}
                      onClick={closeSearch}
                      className="flex items-center gap-3 border border-border/80 bg-white p-2 transition-colors hover:bg-muted"
                    >
                      <div className="relative h-16 w-14 shrink-0 bg-background overflow-hidden">
                        {item.primaryImageUrl ? (
                          <Image
                            src={item.primaryImageUrl}
                            alt={item.primaryImageAlt || item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                            Hefly
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          <HighlightMatch text={item.name} query={searchQuery} />
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs tabular-nums">
                          <span className="font-bold">
                            {formatBdtPaisa(item.basePrice)}
                          </span>
                          {item.compareAtPrice &&
                            item.compareAtPrice > item.basePrice && (
                              <span className="text-muted-foreground line-through">
                                {formatBdtPaisa(item.compareAtPrice)}
                              </span>
                            )}
                          {item.discountPercent > 0 && (
                            <span className="bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                              -{item.discountPercent}%
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                !searchLoading && (
                  <div className="mt-3 border border-border bg-background/60 px-4 py-6 text-center">
                    <p className="text-sm font-semibold">Nothing found</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Try another word or clear filters.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedCategory("");
                        setInStockOnly(false);
                      }}
                      className="mt-3 inline-flex min-h-9 items-center border border-primary px-3 text-xs font-bold uppercase"
                    >
                      Clear filters
                    </button>
                  </div>
                )
              )}

              {/* Footer View All */}
              <div className="mt-3 border-t border-border pt-3">
                <Link
                  href={buildShopResultsHref()}
                  onClick={closeSearch}
                  className="flex min-h-11 w-full items-center justify-between bg-primary px-4 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                >
                  <span>
                    {searchQuery.trim()
                      ? `View all results for "${searchQuery.trim()}"`
                      : "View all in Shop"}
                  </span>
                  <ArrowRight className="size-4" strokeWidth={1.9} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Backdrop scrim when dropdown search is open */}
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
