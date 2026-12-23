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
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-white md:hidden"
    >
      <Link
        href="/"
        className={cn(
          "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
          pathname === "/" ? "text-foreground" : "text-muted-foreground",
        )}
      >
        <Home className="size-4" strokeWidth={1.9} />
        <span>Home</span>
      </Link>

      <Link
        href="/shop"
        className={cn(
          "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
          pathname.startsWith("/shop")
            ? "text-foreground"
            : "text-muted-foreground",
        )}
      >
        <Store className="size-4" strokeWidth={1.9} />
        <span>Shop</span>
      </Link>

      <button
        type="button"
        onClick={openCart}
        className="relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-foreground"
      >
        <ShoppingBag className="size-4" strokeWidth={1.9} />
        <span>Cart</span>
        {totalItems > 0 && (
          <span className="absolute top-1.5 right-3 inline-flex min-w-4 h-4 items-center justify-center bg-primary px-1 text-[10px] font-bold text-primary-foreground tabular-nums">
            {totalItems}
          </span>
        )}
      </button>

      <Link
        href="/track-order"
        className={cn(
          "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
          pathname.startsWith("/track")
            ? "text-foreground"
            : "text-muted-foreground",
        )}
      >
        <PackageSearch className="size-4" strokeWidth={1.9} />
        <span>Track</span>
      </Link>

      <button
        type="button"
        onClick={openSearch}
        className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
      >
        <Search className="size-4" strokeWidth={1.9} />
        <span>Search</span>
      </button>
    </nav>
  );
}
