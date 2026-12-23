"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { ShopImage } from "@/components/shop/shop-image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { shopProxyFetch } from "@/lib/api";
import {
  formatBdtPaisa,
  type ProductCardDto,
  type ProductCardVariantDto,
  type ProductDetailDto,
} from "@/lib/contracts";
import { generateTrackingEventId, trackShopFunnelEvent } from "@/lib/tracking";
import { cn } from "@/lib/utils";

const BUTTON =
  "inline-flex min-h-11 w-full items-center justify-center gap-2 border border-black bg-black px-4 text-sm font-bold tracking-wide text-white transition-colors duration-300 hover:bg-white hover:text-black disabled:opacity-60 touch-manipulation";

export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardDto;
  priority?: boolean;
}) {
  const router = useRouter();
  const { addItem } = useCart();

  const [variantModalOpen, setVariantModalOpen] = React.useState(false);
  const [loadingVariants, setLoadingVariants] = React.useState(false);
  const [variants, setVariants] = React.useState<ProductCardVariantDto[]>(
    product.variants ?? [],
  );
  const [selectedVariantId, setSelectedVariantId] = React.useState<string>("");

  const addAndGoCheckout = React.useCallback(
    (chosen: ProductCardVariantDto) => {
      const unitPrice = chosen.priceOverride ?? product.basePrice;
      addItem(
        {
          variantId: chosen.id,
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          size: chosen.size,
          colour: chosen.colour,
          sku: `${product.slug.slice(0, 10).toUpperCase()}-${chosen.size}`,
          unitPrice,
          qty: 1,
          stockQty: chosen.stockQty,
          imageUrl: product.primaryImageUrl,
        },
        { openDrawer: false },
      );

      trackShopFunnelEvent({
        eventName: "AddToCart",
        eventId: generateTrackingEventId("atc"),
        valuePaisa: unitPrice,
        contentIds: [product.id],
        contentName: product.name,
        numItems: 1,
        items: [
          {
            item_id: product.id,
            item_name: product.name,
            price: Math.round(unitPrice / 100),
            quantity: 1,
          },
        ],
      });

      setVariantModalOpen(false);
      router.push("/checkout");
    },
    [addItem, product, router],
  );

  const handleOrderNowClick = async () => {
    if (!product.inStock) {
      router.push(`/product/${product.slug}`);
      return;
    }

    let list = variants;
    if (list.length === 0) {
      setLoadingVariants(true);
      try {
        const detail = await shopProxyFetch<ProductDetailDto>(
          `/products/${encodeURIComponent(product.slug)}`,
        );
        list = detail.variants.map((v) => ({
          id: v.id,
          size: v.size,
          colour: v.colour,
          priceOverride: v.priceOverride,
          stockQty: v.stockQty,
        }));
        setVariants(list);
      } catch {
        router.push(`/product/${product.slug}`);
        return;
      } finally {
        setLoadingVariants(false);
      }
    }

    const available = list.filter((v) => v.stockQty > 0);
    if (available.length === 0) {
      toast.error("This item is currently out of stock.");
      return;
    }

    if (available.length === 1) {
      addAndGoCheckout(available[0]);
      return;
    }

    setSelectedVariantId(available[0].id);
    setVariantModalOpen(true);
  };

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) ??
    variants.find((v) => v.stockQty > 0) ??
    variants[0];

  const uniqueColours = React.useMemo(
    () => Array.from(new Set(variants.map((v) => v.colour))),
    [variants],
  );

  const activeColour = selectedVariant?.colour ?? uniqueColours[0] ?? "";
  const variantsInColour = variants.filter((v) => v.colour === activeColour);

  return (
    <>
      <article className="group flex flex-col bg-white ring-1 ring-black/10 transition-shadow duration-500 hover:shadow-[0_20px_40px_-20px_rgba(0,0,0,0.35)] hover:ring-black/30">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100">
          <Link
            href={`/product/${product.slug}`}
            prefetch={true}
            className="relative block h-full w-full touch-manipulation"
            aria-label={product.name}
          >
            <ShopImage
              src={product.primaryImageUrl}
              alt={product.primaryImageAlt || product.name}
              fill
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover object-top transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
            />
          </Link>

          {product.discountPercent > 0 && (
            <span className="pointer-events-none absolute top-2.5 left-2.5 z-10 bg-red-700 px-2 py-1 text-xs font-bold text-white tabular-nums">
              -{product.discountPercent}%
            </span>
          )}

          {!product.inStock && (
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 bg-white px-2 py-1 text-xs font-bold text-black">
              Sold Out
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-3 text-center sm:p-4">
          <div className="flex-1">
            <Link
              href={`/product/${product.slug}`}
              prefetch={true}
              className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-900 hover:underline sm:text-[15px]"
            >
              {product.name}
            </Link>
            <div className="mt-2 flex flex-wrap items-baseline justify-center gap-x-2 tabular-nums">
              <span className="text-base font-extrabold text-black sm:text-lg">
                {formatBdtPaisa(product.basePrice)}
              </span>
              {product.compareAtPrice &&
                product.compareAtPrice > product.basePrice && (
                  <span className="text-xs text-neutral-500 line-through">
                    {formatBdtPaisa(product.compareAtPrice)}
                  </span>
                )}
            </div>
          </div>

          {product.inStock ? (
            <button
              type="button"
              disabled={loadingVariants}
              onClick={() => void handleOrderNowClick()}
              className={BUTTON}
            >
              {loadingVariants && <Loader2 className="size-4 animate-spin" />}
              Buy Now
            </button>
          ) : (
            <Link
              href={`/product/${product.slug}`}
              prefetch={true}
              className={cn(
                BUTTON,
                "bg-white text-black hover:bg-black hover:text-white",
              )}
            >
              View Details
            </Link>
          )}
        </div>
      </article>

      <Dialog open={variantModalOpen} onOpenChange={setVariantModalOpen}>
        <DialogContent className="rounded-none border border-black bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              Select Size &amp; Variant
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center gap-3 border border-neutral-200 p-2.5">
              <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-neutral-100">
                <ShopImage
                  src={product.primaryImageUrl}
                  alt={product.name}
                  fill
                  sizes="56px"
                  className="object-cover object-top"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-black">
                  {product.name}
                </p>
                <p className="mt-1 text-sm font-extrabold tabular-nums">
                  {formatBdtPaisa(
                    selectedVariant?.priceOverride ?? product.basePrice,
                  )}
                </p>
              </div>
            </div>

            {uniqueColours.length > 1 && (
              <div>
                <p className="text-sm font-bold">
                  Colour:{" "}
                  <span className="text-muted-foreground">{activeColour}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {uniqueColours.map((colour) => (
                    <button
                      key={colour}
                      type="button"
                      onClick={() => {
                        const match =
                          variants.find(
                            (v) => v.colour === colour && v.stockQty > 0,
                          ) ?? variants.find((v) => v.colour === colour);
                        if (match) setSelectedVariantId(match.id);
                      }}
                      className={cn(
                        "min-h-10 border px-3 text-xs font-bold uppercase",
                        activeColour === colour
                          ? "border-black bg-black text-white"
                          : "border-neutral-300 bg-white text-black hover:border-black",
                      )}
                    >
                      {colour}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-sm font-bold">
                Size:{" "}
                <span className="text-muted-foreground">
                  {selectedVariant?.size || "-"}
                </span>
              </p>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {variantsInColour.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    disabled={v.stockQty <= 0}
                    onClick={() => setSelectedVariantId(v.id)}
                    className={cn(
                      "min-h-11 border px-2 text-xs font-bold uppercase",
                      v.id === selectedVariant?.id
                        ? "border-black bg-black text-white"
                        : "border-neutral-300 bg-white text-black hover:border-black",
                      v.stockQty <= 0 &&
                        "cursor-not-allowed opacity-40 line-through",
                    )}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={!selectedVariant || selectedVariant.stockQty <= 0}
              onClick={() => {
                if (selectedVariant) addAndGoCheckout(selectedVariant);
              }}
              className={BUTTON}
            >
              Buy Now
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
