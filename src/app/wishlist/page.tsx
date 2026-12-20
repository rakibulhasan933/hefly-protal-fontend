"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { ProductCard } from "@/components/shop/product-card";

export default function WishlistPage() {
  const { wishlist } = useCart();

  return (
    <div className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8">
      <div className="border-b border-border pb-4">
        <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Saved Items
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-tight uppercase sm:text-3xl">
          Wishlist ({wishlist.length})
        </h1>
      </div>

      {wishlist.length === 0 ? (
        <div className="mt-6 border border-border bg-white px-6 py-16 text-center">
          <Heart
            className="mx-auto size-12 text-muted-foreground"
            strokeWidth={1.5}
          />
          <h2 className="mt-4 text-xl font-black uppercase">
            No saved pieces yet
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Tap the heart icon on any product to save it for later.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-11 items-center justify-center bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          >
            Browse Shop
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {wishlist.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
