"use client";

import * as React from "react";
import { ProductCard } from "@/components/shop/product-card";
import { ShopSidebar, ShopToolbar } from "@/components/shop/shop-controls";
import { Pagination } from "@/components/ui/pagination";
import type { ShopCatalog } from "@/lib/api";
import type { CategoryPublicDto, ProductCardDto } from "@/lib/contracts";
import {
  SHOP_PAGE_SIZE,
  buildShopHref,
  readShopFilterState,
  type ShopFilterState,
} from "@/lib/shop-filters";

const EMPTY_FILTERS: Partial<ShopFilterState> = {
  q: "",
  category: "",
  size: "",
  colour: "",
  inStock: false,
  sort: "newest",
  page: 1,
};

function isProductInStock(product: ProductCardDto): boolean {
  if (!product.inStock) return false;
  const variants = product.variants ?? [];
  if (variants.length === 0) return true;
  return variants.some((variant) => variant.stockQty > 0);
}

function matchesVariantFilters(product: ProductCardDto, state: ShopFilterState) {
  const size = state.size.trim().toUpperCase();
  const colour = state.colour.trim().toLowerCase();
  if (!size && !colour) return true;

  const variants = product.variants ?? [];
  return variants.some((variant) => {
    if (size && variant.size.toUpperCase() !== size) return false;
    if (colour && variant.colour.toLowerCase() !== colour) return false;
    if (state.inStock && variant.stockQty <= 0) return false;
    return true;
  });
}

function filterCatalog(
  catalog: ShopCatalog,
  state: ShopFilterState,
): ProductCardDto[] {
  const needle = state.q.trim().toLowerCase();
  const category = state.category;

  const matched = catalog.products.filter((product) => {
    if (needle && !product.name.toLowerCase().includes(needle)) return false;
    if (
      category &&
      !(catalog.categorySlugsByProductId[product.id] ?? []).includes(category)
    ) {
      return false;
    }
    if (state.inStock && !isProductInStock(product)) return false;
    return matchesVariantFilters(product, state);
  });

  const order = catalog.sortOrderIds[state.sort];
  if (state.sort === "newest" || !order?.length) return matched;

  const rank = new Map(order.map((id, idx) => [id, idx]));
  return [...matched].sort(
    (a, b) =>
      (rank.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
      (rank.get(b.id) ?? Number.MAX_SAFE_INTEGER),
  );
}

export function ShopBrowser({
  initialState,
  categories,
  catalog,
}: {
  initialState: ShopFilterState;
  categories: CategoryPublicDto[];
  catalog: ShopCatalog;
}) {
  const [state, setState] = React.useState(initialState);
  const resultsRef = React.useRef<HTMLDivElement>(null);

  const commit = (
    patch: Partial<ShopFilterState>,
    options?: { replace?: boolean },
  ) => {
    const next = { ...state, ...patch };
    setState(next);
    const href = buildShopHref(next);
    const current = `${window.location.pathname}${window.location.search}`;
    if (href === current) return;
    if (options?.replace) {
      window.history.replaceState(window.history.state, "", href);
    } else {
      window.history.pushState(window.history.state, "", href);
    }
  };

  React.useEffect(() => {
    const syncFromLocation = () => {
      setState(
        readShopFilterState(new URLSearchParams(window.location.search)),
      );
    };
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, []);

  const filtered = React.useMemo(
    () => filterCatalog(catalog, state),
    [catalog, state],
  );
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / SHOP_PAGE_SIZE));
  const currentPage = Math.min(state.page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * SHOP_PAGE_SIZE,
    currentPage * SHOP_PAGE_SIZE,
  );

  const activeCategory = categories.find((c) => c.slug === state.category);
  const title = state.q
    ? `Results for “${state.q}”`
    : (activeCategory?.name ?? "All Products");

  const clearFilters = () => commit(EMPTY_FILTERS);

  const goToPage = (page: number) => {
    commit({ page }, { replace: true });
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <header className="mb-6 sm:mb-10">
        <h1 className="text-3xl font-black tracking-tight text-balance sm:text-5xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Cash on Delivery available nationwide.
        </p>
      </header>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
        <ShopSidebar
          state={state}
          categories={categories}
          onUpdate={commit}
          onReset={clearFilters}
        />

        <div className="min-w-0 flex-1 space-y-6">
          <ShopToolbar
            state={state}
            categories={categories}
            onUpdate={commit}
            onClear={clearFilters}
            totalSlot={
              <p className="text-sm text-muted-foreground tabular-nums">
                {total} product{total === 1 ? "" : "s"}
              </p>
            }
          />

          <div ref={resultsRef} className="scroll-mt-24">
            {pageItems.length === 0 ? (
              <div className="rounded-2xl border border-black/15 bg-white px-6 py-20 text-center shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white">
                <h2 className="text-xl font-extrabold text-black">
                  No products match these filters
                </h2>
                <p className="mt-2 text-sm text-neutral-600">
                  Remove a filter or try another search.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-black bg-black px-6 text-sm font-bold text-white transition-colors hover:bg-white hover:text-black"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-8 md:grid-cols-3">
                {pageItems.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={idx < 2}
                  />
                ))}
              </div>
            )}
          </div>

          <Pagination
            page={currentPage}
            limit={SHOP_PAGE_SIZE}
            total={total}
            totalPages={totalPages}
            onPageChange={goToPage}
          />
        </div>
      </div>
    </>
  );
}
