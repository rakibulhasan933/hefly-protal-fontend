"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Heart,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  ShoppingBag,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ShopApiError, shopProxyFetch } from "@/lib/api";
import { generateTrackingEventId, trackShopFunnelEvent } from "@/lib/tracking";
import {
  formatBdtPaisa,
  type ProductCardDto,
  type ProductDetailDto,
  type ProductReviewItemDto,
  type ProductReviewsResponseDto,
  type PublicSettingsDto,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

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
  const { user } = useAuth();
  const { addItem, isWishlisted, toggleWishlist } = useCart();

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
      if (!map.has(v.colour)) {
        map.set(v.colour, v.colourHex);
      }
    }
    return Array.from(map.entries()).map(([colour, hex]) => ({ colour, hex }));
  }, [product.variants]);

  const firstAvailable =
    product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];

  const preferredSize = user?.preferredSize ?? null;
  const preferredVariant = React.useMemo(() => {
    if (!preferredSize) return null;
    const target = preferredSize.trim().toUpperCase();
    return (
      product.variants.find(
        (v) => v.size.toUpperCase() === target && v.stockQty > 0,
      ) ?? null
    );
  }, [product.variants, preferredSize]);

  const [pickedColour, setPickedColour] = React.useState<string | null>(null);
  const [pickedVariantId, setPickedVariantId] = React.useState<string | null>(
    null,
  );
  const [qty, setQty] = React.useState(1);

  const selectedColour =
    pickedColour ?? preferredVariant?.colour ?? firstAvailable?.colour ?? "";
  const selectedVariantId =
    pickedVariantId ?? preferredVariant?.id ?? firstAvailable?.id ?? "";

  const variantsForColour = React.useMemo(
    () =>
      selectedColour
        ? product.variants.filter((v) => v.colour === selectedColour)
        : product.variants,
    [product.variants, selectedColour],
  );

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? firstAvailable;

  const activePrice =
    selectedVariant?.priceOverride ?? product.basePrice;
  const inStock = Boolean(selectedVariant && selectedVariant.stockQty > 0);
  const maxQty = selectedVariant ? Math.max(1, selectedVariant.stockQty) : 1;

  const handleColourChange = (colour: string) => {
    setPickedColour(colour);
    const matches = product.variants.filter((v) => v.colour === colour);
    const targetSize = user?.preferredSize?.trim().toUpperCase();
    const pick =
      (targetSize
        ? matches.find(
            (v) => v.size.toUpperCase() === targetSize && v.stockQty > 0,
          )
        : undefined) ??
      matches.find((v) => v.stockQty > 0) ??
      matches[0];
    if (pick) {
      setPickedVariantId(pick.id);
      setQty(1);
    }
  };

  const productCardPayload: ProductCardDto = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    basePrice: product.basePrice,
    compareAtPrice: product.compareAtPrice,
    discountPercent: product.discountPercent,
    primaryImageUrl: images[0]?.url ?? null,
    primaryImageAlt: images[0]?.alt ?? product.name,
    isNewArrival: product.isNewArrival,
    isBestSeller: product.isBestSeller,
    isHotDeal: product.isHotDeal,
    hotDealEndsAt: product.hotDealEndsAt,
    inStock: product.variants.some((v) => v.stockQty > 0),
  };

  const wished = isWishlisted(product.id);

  const ctaContainerRef = React.useRef<HTMLDivElement | null>(null);
  const [showStickyBar, setShowStickyBar] = React.useState(false);

  React.useEffect(() => {
    const target = ctaContainerRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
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

    if (goCheckout) {
      router.push(user ? "/checkout" : "/login?next=/checkout");
    }
  };

  // Reviews state (with client pagination)
  const [reviewsList, setReviewsList] = React.useState<ProductReviewItemDto[]>(
    initialReviews.items,
  );
  const [reviewsMeta, setReviewsMeta] = React.useState(initialReviews.meta);
  const [reviewsLoading, setReviewsLoading] = React.useState(false);
  const [reviewsError, setReviewsError] = React.useState<string | null>(null);
  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewText, setReviewText] = React.useState("");
  const [reviewSubmitting, setReviewSubmitting] = React.useState(false);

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
      const msg =
        err instanceof ShopApiError ? err.message : "Could not load reviews.";
      setReviewsError(msg);
      toast.error(msg);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to your account to submit a review.");
      return;
    }
    if (reviewText.trim().length < 4) {
      toast.error("Please write at least a short sentence for your review.");
      return;
    }

    setReviewSubmitting(true);
    try {
      await shopProxyFetch(
        `/products/${encodeURIComponent(product.slug)}/reviews`,
        {
          method: "POST",
          body: JSON.stringify({
            rating: reviewRating,
            text: reviewText.trim(),
          }),
        },
      );
      setReviewText("");
      toast.success("Review submitted! It will appear once approved.");
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Could not submit your review.";
      toast.error(msg);
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Left gallery: desktop fabric hover zoom + mobile fullscreen lightbox */}
        <div className="lg:col-span-7">
          <ProductImageMagnifier
            images={images}
            activeIdx={activeImageIdx}
            onSelectIdx={setActiveImageIdx}
            productName={product.name}
            discountPercent={product.discountPercent}
          />
        </div>

        {/* Right purchase panel */}
        <div className="lg:col-span-5">
          <div className="border border-border bg-white p-5 sm:p-7 space-y-5">
            {product.category && (
              <Link
                href={`/shop?category=${encodeURIComponent(product.category.slug)}`}
                className="inline-block text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground hover:underline"
              >
                {product.category.name}
              </Link>
            )}

            <h1 className="text-2xl font-black tracking-tight uppercase sm:text-3xl">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 tabular-nums">
              <span className="text-2xl font-black">
                {formatBdtPaisa(activePrice)}
              </span>
              {product.compareAtPrice &&
                product.compareAtPrice > activePrice && (
                  <span className="text-base text-muted-foreground line-through">
                    {formatBdtPaisa(product.compareAtPrice)}
                  </span>
                )}
              {product.ratingSummary.count > 0 && (
                <span className="ml-auto inline-flex items-center gap-1 text-xs font-bold">
                  <Star className="size-3.5 fill-foreground" strokeWidth={1.9} />
                  <span>{product.ratingSummary.average.toFixed(1)}</span>
                  <span className="text-muted-foreground">
                    ({product.ratingSummary.count})
                  </span>
                </span>
              )}
            </div>

            {product.fabricGsm && (
              <div className="border-y border-border py-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Fabric: <span className="text-foreground">{product.fabricGsm}</span>
              </div>
            )}

            {/* Colour selection */}
            {uniqueColours.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider">
                  Colour:{" "}
                  <span className="text-muted-foreground">{selectedColour}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {uniqueColours.map((c) => (
                    <button
                      key={c.colour}
                      type="button"
                      onClick={() => handleColourChange(c.colour)}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-2 border px-3.5 text-xs font-bold uppercase transition-colors",
                        selectedColour === c.colour
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-white hover:bg-muted",
                      )}
                    >
                      {c.hex && (
                        <span
                          className="size-3.5 border border-border"
                          style={{ backgroundColor: c.hex }}
                        />
                      )}
                      <span>{c.colour}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size selection + Size Chart modal */}
            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider">
                  Size:{" "}
                  <span className="text-muted-foreground">
                    {selectedVariant?.size || "-"}
                  </span>
                </p>
                {product.sizeChart && product.sizeChart.length > 0 && (
                  <Dialog>
                    <DialogTrigger
                      render={
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase underline underline-offset-4 hover:text-muted-foreground"
                        >
                          <Ruler className="size-3.5" strokeWidth={1.9} />
                          <span>Size Chart</span>
                        </button>
                      }
                    />
                    <DialogContent className="sm:max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="uppercase tracking-wider">
                          Size Guide — {product.name}
                        </DialogTitle>
                      </DialogHeader>
                      <div className="overflow-x-auto border border-border">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-border bg-background font-bold uppercase">
                            <tr>
                              <th className="p-2.5">Size</th>
                              <th className="p-2.5">Chest</th>
                              <th className="p-2.5">Length</th>
                              <th className="p-2.5">Shoulder</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {product.sizeChart.map((row) => (
                              <tr key={row.size}>
                                <td className="p-2.5 font-bold">{row.size}</td>
                                <td className="p-2.5">{row.chest || "-"}</td>
                                <td className="p-2.5">{row.length || "-"}</td>
                                <td className="p-2.5">{row.shoulder || "-"}</td>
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
                      onClick={() => {
                        setPickedVariantId(variant.id);
                        setQty(1);
                      }}
                      className={cn(
                        "min-h-11 border px-2 text-xs font-bold uppercase transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-white hover:bg-muted",
                        soldOut && "cursor-not-allowed opacity-40 line-through",
                      )}
                    >
                      {variant.size}
                    </button>
                  );
                })}
              </div>

              {selectedVariant && (
                <p className="mt-2 text-xs font-semibold text-muted-foreground">
                  {selectedVariant.stockQty <= 0
                    ? "Out of stock"
                    : selectedVariant.stockQty <=
                        selectedVariant.lowStockThreshold
                      ? `Only ${selectedVariant.stockQty} left in stock`
                      : "In stock · Ready to dispatch"}
                </p>
              )}
            </div>

            {/* Quantity + Actions */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-border">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex size-11 items-center justify-center hover:bg-muted"
                  >
                    <Minus className="size-4" strokeWidth={1.9} />
                  </button>
                  <span className="w-10 text-center text-sm font-bold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    disabled={!inStock || qty >= maxQty}
                    aria-label="Increase quantity"
                    className="inline-flex size-11 items-center justify-center hover:bg-muted disabled:opacity-40"
                  >
                    <Plus className="size-4" strokeWidth={1.9} />
                  </button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => toggleWishlist(productCardPayload)}
                  aria-label="Save to wishlist"
                  className="px-4"
                >
                  <Heart
                    className={cn("size-4", wished && "fill-foreground")}
                    strokeWidth={1.9}
                  />
                  <span>{wished ? "Saved" : "Save"}</span>
                </Button>
              </div>

              <div ref={ctaContainerRef} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={!inStock}
                  onClick={() => handleAddToCart(false)}
                  size="lg"
                >
                  <ShoppingBag className="size-4" strokeWidth={1.9} />
                  <span>Add to Cart</span>
                </Button>
                <Button
                  type="button"
                  disabled={!inStock}
                  onClick={() => handleAddToCart(true)}
                  size="lg"
                >
                  <span>{inStock ? "Buy Now" : "Sold Out"}</span>
                </Button>
              </div>
            </div>

            {product.description && (
              <p className="border-t border-border pt-4 text-sm leading-relaxed text-foreground">
                {product.description}
              </p>
            )}

            <Accordion className="border-t border-border">
              <AccordionItem value="delivery">
                <AccordionTrigger>Delivery &amp; Payment</AccordionTrigger>
                <AccordionContent>
                  <p>
                    Cash on Delivery and bKash Manual accepted. Inside Dhaka:{" "}
                    {formatBdtPaisa(
                      publicSettings.deliveryCharges.insideDhakaPaisa,
                    )}{" "}
                    (24–48h). Outside Dhaka:{" "}
                    {formatBdtPaisa(
                      publicSettings.deliveryCharges.outsideDhakaPaisa,
                    )}{" "}
                    (3–5 days).
                  </p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="returns">
                <AccordionTrigger>7-Day Size Exchange</AccordionTrigger>
                <AccordionContent>
                  <p>
                    Unused items with original tags can be exchanged within 7
                    days of delivery. Call{" "}
                    {publicSettings.shopContact.hotline} or request from your
                    account.
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="border border-border bg-white p-5 sm:p-8">
        <div className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-black uppercase tracking-tight">
              Customer Reviews ({initialReviews.summary.count})
            </h2>
            {initialReviews.summary.count > 0 && (
              <p className="mt-1 text-xs font-semibold text-muted-foreground">
                Average rating {initialReviews.summary.average.toFixed(1)} / 5
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            {reviewsError && (
              <div className="flex flex-wrap items-center justify-between gap-2 border border-destructive/40 bg-destructive/5 p-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-destructive">
                  <AlertCircle className="size-4" strokeWidth={1.9} />
                  {reviewsError}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void loadReviewsPage(reviewsMeta.page)}
                >
                  <RefreshCw className="size-3.5" strokeWidth={1.9} />
                  <span>Retry</span>
                </Button>
              </div>
            )}

            {reviewsLoading ? (
              <div className="flex items-center justify-center border border-border bg-background/40 py-10 text-xs font-semibold text-muted-foreground gap-2">
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />
                <span>Loading reviews...</span>
              </div>
            ) : reviewsList.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No published reviews yet for this product.
              </p>
            ) : (
              reviewsList.map((rev) => (
                <article
                  key={rev.id}
                  className="border border-border bg-background/40 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "size-3.5",
                            i < rev.rating
                              ? "fill-foreground text-foreground"
                              : "text-muted-foreground/40",
                          )}
                          strokeWidth={1.9}
                        />
                      ))}
                    </div>
                    {rev.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-success">
                        <CheckCircle2 className="size-3.5" strokeWidth={2} />
                        Verified Buyer
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed">{rev.text}</p>
                  <p className="text-xs font-bold text-muted-foreground">
                    {rev.reviewerName} ·{" "}
                    {new Date(rev.createdAt).toLocaleDateString("en-GB")}
                  </p>
                </article>
              ))
            )}

            <Pagination
              page={reviewsMeta.page}
              limit={reviewsMeta.limit}
              total={reviewsMeta.total}
              totalPages={reviewsMeta.totalPages}
              onPageChange={(targetPage) => void loadReviewsPage(targetPage)}
            />
          </div>

          <form
            onSubmit={handleSubmitReview}
            className="lg:col-span-5 border border-border bg-background/40 p-5 space-y-4 self-start"
          >
            <h3 className="text-sm font-extrabold uppercase tracking-wider">
              Write a Review
            </h3>

            {!user && (
              <p className="border border-border bg-white p-3 text-xs text-muted-foreground">
                <Link
                  href="/account"
                  className="font-bold text-foreground underline underline-offset-4"
                >
                  Sign in
                </Link>{" "}
                with your account to post a review.
              </p>
            )}

            <div>
              <p className="text-xs font-bold uppercase text-muted-foreground">
                Rating
              </p>
              <div className="mt-2 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setReviewRating(score)}
                    aria-label={`${score} stars`}
                    className="inline-flex size-10 items-center justify-center border border-border bg-white hover:bg-muted"
                  >
                    <Star
                      className={cn(
                        "size-4",
                        score <= reviewRating
                          ? "fill-foreground text-foreground"
                          : "text-muted-foreground/40",
                      )}
                      strokeWidth={1.9}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="review-text"
                className="block text-xs font-bold uppercase text-muted-foreground"
              >
                Your Experience
              </label>
              <Textarea
                id="review-text"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share fit, fabric quality, or sizing notes..."
                className="mt-1.5"
                rows={3}
              />
            </div>

            <Button type="submit" disabled={reviewSubmitting} className="w-full">
              {reviewSubmitting && (
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />
              )}
              <span>
                {reviewSubmitting ? "Submitting..." : "Submit Review"}
              </span>
            </Button>
          </form>
        </div>
      </section>

      {/* Sticky Add-to-Cart Bar */}
      {showStickyBar && (
        <div
          role="region"
          aria-label="Quick add bar"
          className="fixed inset-x-0 bottom-16 lg:bottom-0 z-40 border-t border-border bg-white/95 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-3 py-2.5 sm:px-5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative size-11 shrink-0 border border-border bg-background overflow-hidden">
                <ShopImage
                  src={images[0]?.url ?? null}
                  alt={product.name}
                  fill
                  sizes="44px"
                  className="object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs sm:text-sm font-bold uppercase">
                  {product.name}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                  <strong className="text-foreground">
                    {formatBdtPaisa(activePrice)}
                  </strong>
                  {selectedVariant && (
                    <span>
                      · Size {selectedVariant.size} ({selectedVariant.colour})
                    </span>
                  )}
                </div>
              </div>
            </div>

            <Button
              type="button"
              disabled={!inStock}
              onClick={() => handleAddToCart(false)}
              className="shrink-0"
            >
              <ShoppingBag className="size-4" strokeWidth={1.9} />
              <span>{inStock ? "Add to Cart" : "Sold Out"}</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
