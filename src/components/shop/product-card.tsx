import Image from "next/image";
import Link from "next/link";
import { formatBdtPaisa, type ProductCardDto } from "@/lib/contracts";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardDto;
  priority?: boolean;
}) {
  const href = `/product/${product.slug}`;

  const totalStock = (product.variants ?? []).reduce(
    (sum, v) => sum + Math.max(0, v.stockQty),
    0,
  );
  const hasVariants = (product.variants ?? []).length > 0;
  const isSoldOut = !product.inStock || (hasVariants && totalStock <= 0);
  const isLowStock = !isSoldOut && hasVariants && totalStock <= 5;

  return (
    <article className="group flex break-inside-avoid flex-col rounded-2xl border border-black/15 bg-white p-2 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white transition-all duration-300 hover:-translate-y-0.5 hover:border-black hover:shadow-[0_16px_34px_-12px_rgba(0,0,0,0.18)]">
      <div className="relative aspect-4/5 w-full overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
        <Link
          href={href}
          prefetch={false}
          className="relative block h-full w-full touch-manipulation"
          aria-label={product.name}
        >
          {product.primaryImageUrl ? (
            <Image
              src={product.primaryImageUrl}
              alt={product.primaryImageAlt || product.name}
              fill
              quality={70}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              sizes="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 24vw"
              className="object-cover object-top transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
            />
          ) : (
            <div
              role="img"
              aria-label={product.name}
              className="flex h-full w-full items-center justify-center bg-background text-xs font-extrabold uppercase tracking-widest text-muted-foreground select-none"
            >
              Hefly
            </div>
          )}

          {product.secondaryImageUrl && (
            <span className="hidden md:block">
              <Image
                src={product.secondaryImageUrl}
                alt={`${product.name} alternate view`}
                fill
                quality={70}
                loading="lazy"
                decoding="async"
                sizes="(max-width: 1024px) 31vw, 24vw"
                className="object-cover object-top opacity-0 transition-opacity duration-500 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100"
              />
            </span>
          )}
        </Link>

        {product.discountPercent > 0 && (
          <span className="pointer-events-none absolute top-1.5 left-1.5 z-10 rounded-full bg-red-700 px-2 py-0.5 text-[10px] font-bold text-white tabular-nums sm:top-2 sm:left-2 sm:px-2.5 sm:py-1 sm:text-[11px]">
            -{product.discountPercent}%
          </span>
        )}

        <span
          className={cn(
            "pointer-events-none absolute right-1.5 bottom-1.5 z-10 rounded-full border px-1.5 py-0.5 text-[9.5px] font-bold tabular-nums backdrop-blur-xs sm:right-2 sm:bottom-2 sm:px-2 sm:text-[10px]",
            isSoldOut
              ? "border-rose-200 bg-rose-50/95 text-rose-700"
              : isLowStock
                ? "border-amber-200 bg-amber-50/95 text-amber-800"
                : "border-black/10 bg-white/90 text-neutral-700",
          )}
        >
          {isSoldOut
            ? "Sold Out"
            : isLowStock
              ? `Low Stock: ${totalStock}`
              : hasVariants
                ? `${totalStock} in stock`
                : "In stock"}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-1.5 pt-3 pb-1.5 sm:px-2 sm:pt-3.5 sm:pb-2">
        <div className="flex-1">
          <Link
            href={href}
            prefetch={false}
            className="line-clamp-2 text-sm font-bold leading-snug text-black hover:underline sm:text-[15px]"
          >
            {product.name}
          </Link>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 tabular-nums">
            <span className="text-base font-black text-black sm:text-lg">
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

        <Link
          href={href}
          prefetch={false}
          className={cn(
            "inline-flex min-h-11 w-full items-center justify-center rounded-xl border-[1.5px] border-black px-4 text-xs font-extrabold uppercase tracking-wider transition-colors duration-200 touch-manipulation",
            isSoldOut
              ? "bg-white text-neutral-600 hover:bg-black hover:text-white"
              : "bg-white text-black hover:bg-black hover:text-white",
          )}
        >
          {isSoldOut ? "View Details" : "ORDER NOW"}
        </Link>
      </div>
    </article>
  );
}
