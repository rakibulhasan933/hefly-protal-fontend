import { ViewTransition } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/shop/product-card";
import { Pagination } from "@/components/ui/pagination";
import { InlineRetryBanner } from "@/components/ui/retry-banner";
import {
  ShopSidebar,
  ShopToolbar,
  type ShopFilterState,
} from "@/components/shop/shop-controls";
import {
  fetchPublicCategories,
  fetchPublicProducts,
  sanitizeShopSort,
} from "@/lib/api";

export const metadata: Metadata = {
  title: "Shop Collection",
  description:
    "Browse all Hefly shirts, hoodies, jackets, and panjabis with nationwide Cash on Delivery.",
  robots: { index: false, follow: true },
};

function readParam(
  val: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(val)) return val[0];
  return val;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pageNum = Math.max(1, Number.parseInt(readParam(sp.page) || "1", 10) || 1);

  const state: ShopFilterState = {
    q: readParam(sp.q)?.trim() || "",
    category: readParam(sp.category)?.trim() || "",
    size: readParam(sp.size)?.trim() || "",
    colour: readParam(sp.colour)?.trim() || "",
    inStock: readParam(sp.inStock) === "true",
    sort: sanitizeShopSort(readParam(sp.sort)),
    page: pageNum,
  };

  const [productsData, categories] = await Promise.all([
    fetchPublicProducts({
      q: state.q || undefined,
      category: state.category || undefined,
      size: state.size || undefined,
      colour: state.colour || undefined,
      inStock: state.inStock || undefined,
      sort: state.sort,
      page: state.page,
      limit: 20,
    }),
    fetchPublicCategories(),
  ]);

  const { items, meta } = productsData;

  const paginationQuery: Record<string, string | undefined> = {
    q: state.q || undefined,
    category: state.category || undefined,
    size: state.size || undefined,
    colour: state.colour || undefined,
    inStock: state.inStock ? "true" : undefined,
    sort: state.sort !== "newest" ? state.sort : undefined,
  };

  return (
    <ViewTransition enter="vt-fade-in" default="none">
      <div className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8">
      <div className="border-b border-border pb-4">
        <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Collection
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-tight uppercase sm:text-3xl">
          {state.q ? `Search: ${state.q}` : "Shop All Pieces"}
        </h1>
      </div>

      <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-start">
        <ShopSidebar state={state} categories={categories} />

        <div className="flex-1 min-w-0 space-y-4">
          <ShopToolbar
            state={state}
            total={meta.total}
            categories={categories}
          />

          {productsData.error ? (
            <InlineRetryBanner message="Could not load products right now. Please retry." />
          ) : items.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
                {items.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={idx < 2}
                  />
                ))}
              </div>

              <Pagination
                page={meta.page}
                limit={meta.limit}
                total={meta.total}
                totalPages={meta.totalPages}
                basePath="/shop"
                query={paginationQuery}
              />
            </>
          ) : (
            <div className="border border-border bg-white px-6 py-16 text-center">
              <h2 className="text-lg font-extrabold uppercase">
                No matching products
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Try clearing one of your active filters or search another term.
              </p>
              <Link
                href="/shop"
                className="mt-5 inline-flex min-h-11 items-center justify-center bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
              >
                Reset Filters
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
    </ViewTransition>
  );
}
