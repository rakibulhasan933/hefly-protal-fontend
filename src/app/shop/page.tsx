import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/shop/product-card";
import { ShopBrowser } from "@/components/shop/shop-browser";
import {
  ShopSidebar,
  ShopToolbar,
} from "@/components/shop/shop-controls";
import { Pagination } from "@/components/ui/pagination";
import { InlineRetryBanner } from "@/components/ui/retry-banner";
import {
  fetchPublicCategories,
  fetchPublicProducts,
  fetchShopCatalog,
} from "@/lib/api";
import type { PaginatedProductsResponseDto } from "@/lib/contracts";
import {
  SHOP_PAGE_SIZE,
  readShopFilterState,
  type ShopFilterState,
} from "@/lib/shop-filters";

export const metadata: Metadata = {
  title: "Shop Collection",
  description:
    "Browse all Hefly shirts, hoodies, jackets, and panjabis with nationwide Cash on Delivery.",
  robots: { index: false, follow: true },
};

type ShopProductsResult = PaginatedProductsResponseDto & { error?: boolean };

function readParam(val: string | string[] | undefined): string | undefined {
  if (Array.isArray(val)) return val[0];
  return val;
}

async function ShopResultCount({
  products,
}: {
  products: Promise<ShopProductsResult>;
}) {
  const { meta } = await products;
  return (
    <p className="text-sm text-muted-foreground tabular-nums">
      {meta.total} product{meta.total === 1 ? "" : "s"}
    </p>
  );
}

function ShopGridSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-black/15 bg-white shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)]"
        >
          <div className="aspect-[4/5] w-full animate-pulse bg-neutral-100" />
          <div className="space-y-2 p-3">
            <div className="h-4 w-4/5 animate-pulse rounded bg-neutral-100" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-neutral-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function ShopResults({
  products,
  paginationQuery,
}: {
  products: Promise<ShopProductsResult>;
  paginationQuery: Record<string, string | undefined>;
}) {
  const { items, meta, error } = await products;

  if (error) {
    return (
      <InlineRetryBanner message="Could not load products right now. Please retry." />
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-black/15 bg-white px-6 py-20 text-center shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white">
        <h2 className="text-xl font-extrabold text-black">
          No products match these filters
        </h2>
        <p className="mt-2 text-sm text-neutral-600">
          Remove a filter or try another search.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-black bg-black px-6 text-sm font-bold text-white transition-colors hover:bg-white hover:text-black"
        >
          Clear filters
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3">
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
  );
}

function readStateFromSearchParams(
  sp: Record<string, string | string[] | undefined>,
): ShopFilterState {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    const single = readParam(value);
    if (single !== undefined) params.set(key, single);
  }
  return readShopFilterState(params);
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const state = readStateFromSearchParams(await searchParams);

  const [categories, catalog] = await Promise.all([
    fetchPublicCategories(),
    fetchShopCatalog(),
  ]);

  if (catalog.complete) {
    return (
      <div className="mx-auto max-w-330 px-3 pt-8 pb-14 sm:px-5 sm:pt-12">
        <ShopBrowser
          initialState={state}
          categories={categories}
          catalog={catalog}
        />
      </div>
    );
  }

  // Catalogues too large to snapshot fall back to server-side filtering.
  const productsPromise = fetchPublicProducts({
    q: state.q || undefined,
    category: state.category || undefined,
    size: state.size || undefined,
    colour: state.colour || undefined,
    inStock: state.inStock || undefined,
    sort: state.sort,
    page: state.page,
    limit: SHOP_PAGE_SIZE,
  });

  const activeCategory = categories.find((c) => c.slug === state.category);
  const title = state.q
    ? `Results for “${state.q}”`
    : (activeCategory?.name ?? "All Products");

  const paginationQuery: Record<string, string | undefined> = {
    q: state.q || undefined,
    category: state.category || undefined,
    size: state.size || undefined,
    colour: state.colour || undefined,
    inStock: state.inStock ? "true" : undefined,
    sort: state.sort !== "newest" ? state.sort : undefined,
  };

  const resultsKey = [
    state.q,
    state.category,
    state.size,
    state.colour,
    state.inStock ? "1" : "0",
    state.sort,
    state.page,
  ].join("|");

  return (
    <div className="mx-auto max-w-330 px-3 pt-8 pb-14 sm:px-5 sm:pt-12">
      <header className="mb-6 sm:mb-10">
        <h1 className="text-3xl font-black tracking-tight text-balance sm:text-5xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Cash on Delivery available nationwide.
        </p>
      </header>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
        <ShopSidebar state={state} categories={categories} />

        <div className="min-w-0 flex-1 space-y-6">
          <ShopToolbar
            state={state}
            categories={categories}
            totalSlot={
              <Suspense
                fallback={
                  <span
                    aria-hidden="true"
                    className="inline-block h-4 w-24 animate-pulse rounded bg-black/10"
                  />
                }
              >
                <ShopResultCount products={productsPromise} />
              </Suspense>
            }
          />

          <Suspense key={resultsKey} fallback={<ShopGridSkeleton />}>
            <ShopResults
              products={productsPromise}
              paginationQuery={paginationQuery}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
