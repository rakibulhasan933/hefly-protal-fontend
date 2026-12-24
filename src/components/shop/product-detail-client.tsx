"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Repeat,
  Ruler,
  ShoppingBag,
  Star,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { shopProxyFetch, ShopApiError } from "@/lib/api";
import { useCart } from "@/components/cart/cart-provider";
import { ProductImageMagnifier } from "@/components/shop/product-image-magnifier";
import { ShopImage } from "@/components/shop/shop-image";
import { Pagination } from "@/components/ui/pagination";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { generateTrackingEventId, trackShopFunnelEvent } from "@/lib/tracking";
import {
  formatBdtPaisa,
  type ProductDetailDto,
  type ProductReviewItemDto,
  type ProductReviewsResponseDto,
  type PublicSettingsDto,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

const ACTION =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-[1.5px] border-black px-5 text-sm font-extrabold uppercase tracking-wide transition-colors active:scale-[0.99] disabled:pointer-events-none disabled:opacity-40";
const CHOICE =
  "min-h-11 rounded-xl border px-3 text-sm font-bold transition-colors";
const CHOSEN = "border-black bg-black text-white";
const UNCHOSEN = "border-black/20 bg-white text-black hover:border-black";

function Stars({ rating }: { rating: number }) {
  return (
    <span
      className="flex gap-0.5"
      role="img"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <Star
          key={i}
          className={cn(
            "size-4",
            i < Math.round(rating) ? "fill-foreground" : "opacity-30",
          )}
        />
      ))}
    </span>
  );
}

export function ProductDetailClient({
  product,
  initialReviews,
  publicSettings,
}: {
  product: ProductDetailDto;
  initialReviews: ProductReviewsResponseDto;
  publicSettings: PublicSettingsDto;
}) {
  const router = useRouter();
  const { addItem } = useCart();

  const images = product.images;
  const [activeImageIdx, setActiveImageIdx] = React.useState(0);
  const viewedProductRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (viewedProductRef.current === product.id) return;
    viewedProductRef.current = product.id;
    trackShopFunnelEvent({
      eventName: "ViewContent",
      eventId: generateTrackingEventId("vc"),
      valuePaisa: product.basePrice,
      contentIds: [product.id],
      contentName: product.name,
      numItems: 1,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: Math.round(product.basePrice / 100),
          quantity: 1,
        },
      ],
    });
  }, [product.id, product.basePrice, product.name]);

  const uniqueColours = React.useMemo(() => {
    const map = new Map<string, string | null>();
    for (const v of product.variants) {
      if (!map.has(v.colour)) map.set(v.colour, v.colourHex);
    }
    return Array.from(map.entries()).map(([colour, hex]) => ({ colour, hex }));
  }, [product.variants]);

  const firstAvailable =
    product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];

  const [pickedColour, setPickedColour] = React.useState<string | null>(null);
  const [pickedVariantId, setPickedVariantId] = React.useState<string | null>(
    null,
  );
  const [qty, setQty] = React.useState(1);

  const selectedColour = pickedColour ?? firstAvailable?.colour ?? "";
  const selectedVariantId = pickedVariantId ?? firstAvailable?.id ?? "";

  const variantsForColour = React.useMemo(
    () =>
      selectedColour
        ? product.variants.filter((v) => v.colour === selectedColour)
        : product.variants,
    [product.variants, selectedColour],
  );

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? firstAvailable;

  const activePrice = selectedVariant?.priceOverride ?? product.basePrice;
  const saving = Math.max(0, (product.compareAtPrice ?? 0) - activePrice);
  const inStock = Boolean(selectedVariant && selectedVariant.stockQty > 0);
  const maxQty = selectedVariant ? Math.max(1, selectedVariant.stockQty) : 1;
  const lowStock =
    inStock && selectedVariant!.stockQty <= selectedVariant!.lowStockThreshold;

  const handleColourChange = (colour: string) => {
    setPickedColour(colour);
    const matches = product.variants.filter((v) => v.colour === colour);
    const pick = matches.find((v) => v.stockQty > 0) ?? matches[0];
    if (pick) {
      setPickedVariantId(pick.id);
      setQty(1);
    }
  };

  const ctaContainerRef = React.useRef<HTMLDivElement | null>(null);
  const [showStickyBar, setShowStickyBar] = React.useState(false);

  React.useEffect(() => {
    const target = ctaContainerRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(
          !entry.isIntersecting && entry.boundingClientRect.top < 0,
        );
      },
      { threshold: 0 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const handleAddToCart = (goCheckout: boolean) => {
    if (!selectedVariant || selectedVariant.stockQty <= 0) {
      toast.error("This variant is currently out of stock.");
      return;
    }

    addItem(
      {
        variantId: selectedVariant.id,
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        size: selectedVariant.size,
        colour: selectedVariant.colour,
        sku: selectedVariant.sku,
        unitPrice: activePrice,
        qty,
        stockQty: selectedVariant.stockQty,
        imageUrl: images[0]?.url ?? null,
      },
      { openDrawer: !goCheckout },
    );

    trackShopFunnelEvent({
      eventName: "AddToCart",
      eventId: generateTrackingEventId("atc"),
      valuePaisa: activePrice * qty,
      contentIds: [product.id],
      contentName: product.name,
      numItems: qty,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          price: Math.round(activePrice / 100),
          quantity: qty,
        },
      ],
    });

    if (goCheckout) router.push("/checkout");
  };

  // Reviews state (with client pagination)
  const [reviewsList, setReviewsList] = React.useState<ProductReviewItemDto[]>(
    initialReviews.items,
  );
  const [reviewsMeta, setReviewsMeta] = React.useState(initialReviews.meta);
  const [reviewsLoading, setReviewsLoading] = React.useState(false);
  const [reviewsError, setReviewsError] = React.useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = React.useState<string | null>(null);
  const failedPage = React.useRef(1);

  const loadReviewsPage = async (targetPage: number) => {
    setReviewsLoading(true);
    setReviewsError(null);
    try {
      const res = await shopProxyFetch<ProductReviewsResponseDto>(
        `/products/${encodeURIComponent(product.slug)}/reviews?page=${targetPage}&limit=${reviewsMeta.limit || 6}`,
      );
      setReviewsList(res.items ?? []);
      setReviewsMeta(res.meta);
    } catch (err) {
      failedPage.current = targetPage;
      const msg =
        err instanceof ShopApiError ? err.message : "Could not load reviews.";
      setReviewsError(msg);
      toast.error(msg);
    } finally {
      setReviewsLoading(false);
    }
  };

  const { deliveryCharges, shopContact } = publicSettings;
  const summary = initialReviews.summary;

  return (
    <div className="space-y-16">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="min-w-0 lg:col-span-7">
          <ProductImageMagnifier
            images={images}
            activeIdx={activeImageIdx}
            onSelectIdx={setActiveImageIdx}
            productName={product.name}
            discountPercent={product.discountPercent}
          />
        </div>

        <div className="space-y-5 lg:sticky lg:top-24 lg:col-span-5">
          <div className="space-y-6 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:p-6">
            <header className="space-y-3 border-b border-black/10 pb-5">
              {product.category && (
                <Link
                  href={`/shop?category=${encodeURIComponent(product.category.slug)}`}
                  prefetch={false}
                  className="inline-block text-xs font-bold uppercase tracking-wider text-neutral-600 hover:text-black hover:underline"
                >
                  {product.category.name}
                </Link>
              )}
              <h1 className="text-2xl font-black leading-tight tracking-tight text-balance text-black sm:text-3xl">
                {product.name}
              </h1>
              {product.ratingSummary.count > 0 && (
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-2 text-sm hover:underline"
                >
                  <Stars rating={product.ratingSummary.average} />
                  <span className="font-bold text-black">
                    {product.ratingSummary.average.toFixed(1)}
                  </span>
                  <span className="text-neutral-600">
                    ({product.ratingSummary.count} reviews)
                  </span>
                </a>
              )}
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
                <span className="text-3xl font-black text-black">
                  {formatBdtPaisa(activePrice)}
                </span>
                {saving > 0 && (
                  <>
                    <span className="text-lg text-neutral-500 line-through">
                      {formatBdtPaisa(product.compareAtPrice!)}
                    </span>
                    <span className="rounded-full bg-red-700 px-2.5 py-0.5 text-xs font-bold text-white">
                      Save {formatBdtPaisa(saving)}
                    </span>
                  </>
                )}
              </div>
              {product.fabricGsm && (
                <p className="text-sm text-neutral-600">
                  Fabric:{" "}
                  <span className="font-bold text-black">
                    {product.fabricGsm}
                  </span>
                </p>
              )}
            </header>

            {uniqueColours.length > 0 && (
              <div>
                <p className="text-sm font-bold text-black">
                  Colour:{" "}
                  <span className="font-normal text-neutral-600">
                    {selectedColour}
                  </span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {uniqueColours.map((c) => (
                    <button
                      key={c.colour}
                      type="button"
                      aria-pressed={selectedColour === c.colour}
                      onClick={() => handleColourChange(c.colour)}
                      className={cn(
                        CHOICE,
                        "inline-flex items-center gap-2 px-3.5",
                        selectedColour === c.colour ? CHOSEN : UNCHOSEN,
                      )}
                    >
                      {c.hex && (
                        <span
                          aria-hidden="true"
                          className="size-4 rounded-full border border-white/60 ring-1 ring-black/30"
                          style={{ backgroundColor: c.hex }}
                        />
                      )}
                      {c.colour}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-black">
                  Size:{" "}
                  <span className="font-normal text-neutral-600">
                    {selectedVariant?.size || "-"}
                  </span>
                </p>
                {product.sizeChart && product.sizeChart.length > 0 && (
                  <Dialog>
                    <DialogTrigger
                      render={
                        <button
                          type="button"
                          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-black underline underline-offset-4"
                        >
                          <Ruler className="size-4" />
                          Size guide
                        </button>
                      }
                    />
                    <DialogContent className="rounded-2xl bg-white sm:max-w-lg">
                      <DialogHeader>
                        <DialogTitle>Size guide: {product.name}</DialogTitle>
                      </DialogHeader>
                      <div className="overflow-x-auto rounded-xl border border-black/15">
                        <table className="w-full text-left text-sm tabular-nums">
                          <thead className="bg-black text-white">
                            <tr>
                              {["Size", "Chest", "Length", "Shoulder"].map(
                                (h) => (
                                  <th key={h} className="p-3">
                                    {h}
                                  </th>
                                ),
                              )}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-black/10">
                            {product.sizeChart.map((row) => (
                              <tr key={row.size}>
                                <td className="p-3 font-bold">{row.size}</td>
                                <td className="p-3">{row.chest || "-"}</td>
                                <td className="p-3">{row.length || "-"}</td>
                                <td className="p-3">{row.shoulder || "-"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </div>

              <div className="mt-2 grid grid-cols-4 gap-2">
                {variantsForColour.map((variant) => {
                  const soldOut = variant.stockQty <= 0;
                  const active = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={soldOut}
                      aria-pressed={active}
                      onClick={() => {
                        setPickedVariantId(variant.id);
                        setQty(1);
                      }}
                      className={cn(
                        CHOICE,
                        active ? CHOSEN : UNCHOSEN,
                        soldOut && "cursor-not-allowed line-through opacity-40",
                      )}
                    >
                      {variant.size}
                    </button>
                  );
                })}
              </div>

              {selectedVariant && (
                <div className="mt-3 flex items-center gap-2 text-sm font-bold">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2.5 rounded-full",
                      !inStock
                        ? "bg-rose-600"
                        : lowStock
                          ? "bg-amber-600"
                          : "bg-emerald-600",
                    )}
                  />
                  <span
                    className={cn(
                      !inStock
                        ? "text-rose-700"
                        : lowStock
                          ? "text-amber-800"
                          : "text-emerald-800",
                    )}
                  >
                    {!inStock
                      ? "Out of Stock"
                      : lowStock
                        ? `Only ${selectedVariant.stockQty} left`
                        : `In Stock: ${selectedVariant.stockQty} pcs`}
                  </span>
                </div>
              )}
            </div>

            <div ref={ctaContainerRef} className="space-y-2.5">
              <div className="flex gap-2.5">
                <div className="inline-flex shrink-0 items-center rounded-xl border border-black/25 bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={!inStock || qty <= 1}
                    aria-label="Decrease quantity"
                    className="inline-flex size-12 items-center justify-center text-black disabled:opacity-30"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span
                    aria-live="polite"
                    className="w-8 text-center text-sm font-bold text-black tabular-nums"
                  >
                    {inStock ? qty : 0}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    disabled={!inStock || qty >= maxQty}
                    aria-label="Increase quantity"
                    className="inline-flex size-12 items-center justify-center text-black disabled:opacity-30"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => handleAddToCart(false)}
                  className={cn(
                    ACTION,
                    "flex-1 bg-white text-black hover:bg-black hover:text-white",
                  )}
                >
                  <ShoppingBag className="size-4" />
                  Add to Cart
                </button>
              </div>
              <button
                type="button"
                disabled={!inStock}
                onClick={() => handleAddToCart(true)}
                className={cn(
                  ACTION,
                  "w-full bg-black text-white hover:bg-white hover:text-black",
                )}
              >
                {inStock ? "ORDER NOW" : "Out of Stock"}
              </button>
            </div>

            <ul className="grid gap-3 rounded-xl border border-black/15 bg-neutral-50/70 p-4 text-sm text-neutral-700">
              <li className="flex gap-3">
                <Truck className="mt-0.5 size-4 shrink-0 text-black" />
                <span>
                  Inside Dhaka {formatBdtPaisa(deliveryCharges.insideDhakaPaisa)}{" "}
                  (24–48h), outside Dhaka{" "}
                  {formatBdtPaisa(deliveryCharges.outsideDhakaPaisa)} (3–5 days)
                </span>
              </li>
              <li className="flex gap-3">
                <Wallet className="mt-0.5 size-4 shrink-0 text-black" />
                <span>Cash on Delivery or bKash Manual</span>
              </li>
              <li className="flex gap-3">
                <Repeat className="mt-0.5 size-4 shrink-0 text-black" />
                <span>7-day size exchange</span>
              </li>
            </ul>

            <Accordion className="border-t border-black/10">
              {product.description && (
                <AccordionItem value="details">
                  <AccordionTrigger>Product details</AccordionTrigger>
                  <AccordionContent>
                    <p className="whitespace-pre-line leading-relaxed text-neutral-700">
                      {product.description}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              )}
              <AccordionItem value="returns">
                <AccordionTrigger>Exchange policy</AccordionTrigger>
                <AccordionContent>
                  <p className="text-neutral-700">
                    Unused items with original tags can be exchanged within 7 days
                    of delivery. Call {shopContact.hotline} for quick support.
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      <section
        id="reviews"
        className="grid scroll-mt-24 gap-8 border-t border-black/15 pt-10 lg:grid-cols-12 lg:gap-12"
      >
        <div className="space-y-3 lg:col-span-4">
          <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
            Customer reviews
          </h2>
          {summary.count > 0 && (
            <>
              <p className="text-6xl font-black tabular-nums">
                {summary.average.toFixed(1)}
              </p>
              <Stars rating={summary.average} />
              <p className="text-sm text-muted-foreground">
                Based on {summary.count} reviews
              </p>
            </>
          )}
        </div>

        <div className="space-y-4 lg:col-span-8">
          {reviewsError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/50 p-3 text-sm"
            >
              <span className="inline-flex items-center gap-2 font-semibold text-destructive">
                <AlertCircle className="size-4" />
                {reviewsError}
              </span>
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-1.5 font-bold underline underline-offset-4"
                onClick={() => void loadReviewsPage(failedPage.current)}
              >
                <RefreshCw className="size-3.5" />
                Retry
              </button>
            </div>
          )}

          {reviewsLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Loading reviews...
            </div>
          ) : reviewsList.length === 0 ? (
            <div className="rounded-2xl border border-black/15 bg-white p-6 text-sm text-neutral-600 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white">
              No published reviews yet for this product.
            </div>
          ) : (
            <div className="space-y-3">
              {reviewsList.map((rev) => (
                <article
                  key={rev.id}
                  className="space-y-2 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Stars rating={rev.rating} />
                    <div className="flex flex-wrap items-center gap-1.5">
                      {rev.source && rev.source !== "website" && (
                        <span className="rounded-full border border-black/15 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-neutral-700">
                          {rev.source}
                        </span>
                      )}
                      {rev.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="size-3.5" />
                          Verified buyer
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="leading-relaxed text-black">{rev.text}</p>
                  {rev.imageUrls && rev.imageUrls.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {rev.imageUrls.map((imgUrl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setLightboxImage(imgUrl)}
                          className="relative size-16 overflow-hidden rounded-lg border border-black/15 bg-neutral-50 transition-transform hover:scale-[1.03]"
                        >
                          <ShopImage
                            src={imgUrl}
                            alt={`Customer photo ${idx + 1}`}
                            fill
                            quality={65}
                            sizes="64px"
                            className="object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-neutral-600">
                    {rev.reviewerName}
                    {rev.customerCity ? ` · ${rev.customerCity}` : ""} ·{" "}
                    {new Date(rev.reviewedAt || rev.createdAt).toLocaleDateString("en-GB")}
                  </p>
                </article>
              ))}
            </div>
          )}

          <Pagination
            page={reviewsMeta.page}
            limit={reviewsMeta.limit}
            total={reviewsMeta.total}
            totalPages={reviewsMeta.totalPages}
            onPageChange={(targetPage) => void loadReviewsPage(targetPage)}
          />
        </div>
      </section>

      <Dialog
        open={Boolean(lightboxImage)}
        onOpenChange={(open) => {
          if (!open) setLightboxImage(null);
        }}
      >
        <DialogContent className="rounded-2xl border border-black/15 bg-white p-3 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold text-black">
              Customer Review Photo
            </DialogTitle>
          </DialogHeader>
          {lightboxImage && (
            <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
              <ShopImage
                src={lightboxImage}
                alt="Customer review photo preview"
                fill
                sizes="500px"
                className="object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {showStickyBar && (
        <div
          role="region"
          aria-label="Quick add bar"
          className="no-print fixed inset-x-0 bottom-14 z-40 border-t border-black/15 bg-white/95 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.18)] backdrop-blur-md md:bottom-0"
        >
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-3 py-2.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
                <ShopImage
                  src={images[0]?.url ?? null}
                  alt={product.name}
                  fill
                  quality={65}
                  sizes="48px"
                  className="object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-black">{product.name}</p>
                <p className="truncate text-xs text-neutral-600 tabular-nums">
                  <strong className="text-black">{formatBdtPaisa(activePrice)}</strong>
                  {selectedVariant &&
                    ` · ${selectedVariant.size} · ${selectedVariant.colour}`}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={!inStock}
              onClick={() => handleAddToCart(false)}
              className={cn(
                ACTION,
                "min-h-11 shrink-0 bg-black text-white hover:bg-white hover:text-black",
              )}
            >
              <ShoppingBag className="size-4" />
              {inStock ? "Add to Cart" : "Out of Stock"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
