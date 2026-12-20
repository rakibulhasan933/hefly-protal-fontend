"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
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

  return (
    <article
      className={cn(
        "hefly-product-card group flex flex-col border border-border bg-white",
        !product.inStock && "opacity-90",
      )}
    >
      <div className="hefly-card-media relative aspect-[4/5] w-full bg-background">
        <Link
          href={`/product/${product.slug}`}
          className="block h-full w-full"
          aria-label={product.name}
        >
          {product.primaryImageUrl ? (
            <Image
              src={product.primaryImageUrl}
              alt={product.primaryImageAlt || product.name}
              fill
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-background text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Hefly
            </div>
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
          className="absolute top-2.5 right-2.5 z-10 inline-flex size-10 items-center justify-center border border-border bg-white text-foreground transition-colors hover:bg-muted"
        >
          <Heart
            className={cn("size-4", wished && "fill-foreground")}
            strokeWidth={1.9}
          />
        </button>
      </div>

      {/* Minimal card body: name, price, Buy Now only (design-system.md §7.2 & §11) */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4 bg-background">
        <div>
          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-2 text-sm font-semibold leading-snug hover:underline"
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
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center bg-primary px-4 text-xs font-bold uppercase tracking-wider text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {product.inStock ? "Buy Now" : "View Item"}
        </Link>
      </div>
    </article>
  );
}
