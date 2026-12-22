"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { ShopImage } from "@/components/shop/shop-image";
import { formatBdtPaisa, type ProductCardDto } from "@/lib/contracts";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardDto;
  priority?: boolean;
}) {
  const { isWishlisted, toggleWishlist } = useCart();
  const wished = isWishlisted(product.id);
  const secondaryUrl =
    product.secondaryImageUrl &&
    product.secondaryImageUrl !== product.primaryImageUrl
      ? product.secondaryImageUrl
      : null;

  return (
    <article
      className={cn(
        "hefly-product-card group flex flex-col border border-border bg-white",
        !product.inStock && "opacity-90",
      )}
    >
      <div className="hefly-card-media relative aspect-[4/5] w-full overflow-hidden bg-background">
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
            className={cn(
              "object-cover object-top transition-transform duration-500 ease-out",
              secondaryUrl
                ? "[@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                : "[@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.045]",
            )}
          />

          {secondaryUrl && (
            <ShopImage
              src={secondaryUrl}
              alt={`${product.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="pointer-events-none object-cover object-top opacity-0 transition-all duration-500 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
            />
          )}

          <span className="hefly-card-shine" aria-hidden="true" />
        </Link>

        {/* Discount badge (square, brand black) */}
        {product.discountPercent > 0 && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 z-10 bg-primary px-2 py-1 text-[11px] font-extrabold tracking-wide text-primary-foreground tabular-nums">
            -{product.discountPercent}%
          </span>
        )}

        {/* Sold out tag */}
        {!product.inStock && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 border border-border bg-white/95 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground">
            Sold Out
          </span>
        )}

        {/* Always-visible square white wishlist heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={
            wished
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={wished}
          className="absolute top-2.5 right-2.5 z-10 inline-flex size-10 items-center justify-center border border-border bg-white text-foreground transition-colors hover:bg-muted touch-manipulation"
        >
          <Heart
            className={cn("size-4", wished && "fill-foreground")}
            strokeWidth={1.9}
          />
        </button>
      </div>

      {/* Minimal card body: name, price, Buy Now only */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4 bg-background">
        <div>
          <Link
            href={`/product/${product.slug}`}
            prefetch={true}
            className="line-clamp-2 text-sm font-semibold leading-snug hover:underline touch-manipulation"
          >
            {product.name}
          </Link>

          <div className="mt-2 flex flex-wrap items-baseline gap-2 tabular-nums">
            <span className="text-base font-extrabold text-foreground">
              {formatBdtPaisa(product.basePrice)}
            </span>
            {product.compareAtPrice &&
              product.compareAtPrice > product.basePrice && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatBdtPaisa(product.compareAtPrice)}
                </span>
              )}
          </div>
        </div>

        <Link
          href={`/product/${product.slug}`}
          prefetch={true}
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center bg-primary px-4 text-xs font-bold uppercase tracking-wider text-primary-foreground transition-colors hover:bg-primary/90 touch-manipulation"
        >
          {product.inStock ? "Buy Now" : "View Item"}
        </Link>
      </div>
    </article>
  );
}
