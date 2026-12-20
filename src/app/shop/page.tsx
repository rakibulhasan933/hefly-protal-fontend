import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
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

  const pageHref = (targetPage: number) => {
    const q = new URLSearchParams();
    if (state.q) q.set("q", state.q);
    if (state.category) q.set("category", state.category);
    if (state.size) q.set("size", state.size);
    if (state.colour) q.set("colour", state.colour);
    if (state.inStock) q.set("inStock", "true");
    if (state.sort !== "newest") q.set("sort", state.sort);
    if (targetPage > 1) q.set("page", String(targetPage));
    const qs = q.toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  return (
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

          {items.length > 0 ? (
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

              {meta.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex items-center justify-between border border-border bg-white p-3"
                >
                  <Link
                    href={pageHref(Math.max(1, meta.page - 1))}
                    aria-disabled={meta.page <= 1}
                    className={`inline-flex min-h-11 items-center gap-1.5 border border-border px-4 text-xs font-bold uppercase ${
                      meta.page <= 1
                        ? "pointer-events-none opacity-40"
                        : "hover:bg-muted"
                    }`}
                  >
                    <ChevronLeft className="size-4" strokeWidth={1.9} />
                    <span>Previous</span>
                  </Link>

                  <span className="text-xs font-bold uppercase tracking-wider tabular-nums">
                    Page {meta.page} of {meta.totalPages}
                  </span>

                  <Link
                    href={pageHref(Math.min(meta.totalPages, meta.page + 1))}
                    aria-disabled={meta.page >= meta.totalPages}
                    className={`inline-flex min-h-11 items-center gap-1.5 border border-border px-4 text-xs font-bold uppercase ${
                      meta.page >= meta.totalPages
                        ? "pointer-events-none opacity-40"
                        : "hover:bg-muted"
                    }`}
                  >
                    <span>Next</span>
                    <ChevronRight className="size-4" strokeWidth={1.9} />
                  </Link>
                </nav>
              )}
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
  );
}
