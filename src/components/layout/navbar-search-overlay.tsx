"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { ShopImage } from "@/components/shop/shop-image";
import { shopProxyFetch } from "@/lib/api";
import {
  formatBdtPaisa,
  type CategoryPublicDto,
  type SearchSuggestResponseDto,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

export function NavbarSearchOverlay({
  open,
  onClose,
  categories,
}: {
  open: boolean;
  onClose: () => void;
  categories: CategoryPublicDto[];
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [inStock, setInStock] = React.useState(false);
  const [data, setData] = React.useState<SearchSuggestResponseDto | null>(null);
  const [loading, setLoading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const params = React.useCallback(() => {
    const sp = new URLSearchParams();
    if (query.trim()) sp.set("q", query.trim());
    if (category) sp.set("category", category);
    if (inStock) sp.set("inStock", "true");
    return sp;
  }, [query, category, inStock]);

  React.useEffect(() => {
    if (!open) return;
    let active = true;
    const controller = new AbortController();
    const t = window.setTimeout(async () => {
      setLoading(true);
      try {
        const sp = params();
        sp.set("limit", "8");
        const res = await shopProxyFetch<SearchSuggestResponseDto>(
          `/search/suggest?${sp}`,
          { signal: controller.signal },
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
      controller.abort();
    };
  }, [open, params]);

  if (!open) return null;

  const qs = params().toString();
  const resultsHref = qs ? `/shop?${qs}` : "/shop";
  const results = data?.items ?? [];
  const popular = data?.popularQueries?.length
    ? data.popularQueries
    : ["Jacket", "Panjabi", "Shirt", "Hoodie", "Tee"];

  const chip = (on: boolean) =>
    cn(
      "min-h-9 rounded-xl border px-3 text-xs font-bold transition-colors",
      on
        ? "border-black bg-black text-white"
        : "border-black/15 bg-white text-black hover:border-black",
    );

  return (
    <>
      <div
        role="dialog"
        aria-label="Search products"
        className="fixed inset-x-0 top-16 z-50 max-h-[78vh] overflow-y-auto px-3 pt-2 pb-4 sm:px-5 lg:top-[74px]"
      >
        <div className="mx-auto max-w-3xl rounded-2xl border border-black/15 bg-white p-4 shadow-[0_20px_44px_-14px_rgba(0,0,0,0.22)] ring-1 ring-inset ring-white sm:p-5">
          <form
            className="flex items-center gap-2 rounded-xl border border-black/20 bg-neutral-50 px-3 focus-within:border-black"
            onSubmit={(e) => {
              e.preventDefault();
              onClose();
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
              onClick={onClose}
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
                onClick={() => setCategory(category === c.slug ? "" : c.slug)}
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
                onClick={onClose}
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
            onClick={onClose}
            className="mt-4 flex min-h-11 items-center justify-between rounded-xl border-[1.5px] border-black bg-black px-4 text-sm font-bold text-white transition-colors hover:bg-white hover:text-black"
          >
            <span>View all in Shop</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      <div
        aria-hidden="true"
        onClick={onClose}
        className="no-print fixed inset-0 z-30 bg-black/30 backdrop-blur-[1px]"
      />
    </>
  );
}
