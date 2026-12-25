"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PackageSearch, Search, ShoppingBag, Store } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { totalItems, openCart, openSearch } = useCart();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-black/15 bg-[#cde3fe]/95 backdrop-blur-md md:hidden"
    >
      <Link
        href="/"
        prefetch={false}
        className={cn(
          "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors",
          pathname === "/" ? "text-black" : "text-neutral-700 hover:text-black",
        )}
      >
        <Home className="size-4" strokeWidth={1.9} />
        <span>Home</span>
      </Link>

      <Link
        href="/shop"
        prefetch={false}
        className={cn(
          "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors",
          pathname.startsWith("/shop")
            ? "text-black"
            : "text-neutral-700 hover:text-black",
        )}
      >
        <Store className="size-4" strokeWidth={1.9} />
        <span>Shop</span>
      </Link>

      <button
        type="button"
        onClick={openCart}
        className="relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-black"
      >
        <ShoppingBag className="size-4" strokeWidth={1.9} />
        <span>Cart</span>
        {totalItems > 0 && (
          <span className="absolute top-1.5 right-3 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[10px] font-bold text-white tabular-nums">
            {totalItems}
          </span>
        )}
      </button>

      <Link
        href="/track-order"
        prefetch={false}
        className={cn(
          "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors",
          pathname.startsWith("/track")
            ? "text-black"
            : "text-neutral-700 hover:text-black",
        )}
      >
        <PackageSearch className="size-4" strokeWidth={1.9} />
        <span>Track</span>
      </Link>

      <button
        type="button"
        onClick={openSearch}
        className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-neutral-700 hover:text-black"
      >
        <Search className="size-4" strokeWidth={1.9} />
        <span>Search</span>
      </button>
    </nav>
  );
}
