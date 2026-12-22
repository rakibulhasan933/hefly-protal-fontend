"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useCart } from "@/components/cart/cart-provider";
import { ShopImage } from "@/components/shop/shop-image";
import { Button } from "@/components/ui/button";
import { formatBdtPaisa, type PublicSettingsDto } from "@/lib/contracts";

export function CartClient({
  publicSettings,
}: {
  publicSettings: PublicSettingsDto;
}) {
  const { user } = useAuth();
  const { items, subtotalPaisa, updateQty, removeItem } = useCart();

  if (items.length === 0) {
    return (
      <div className="border border-border bg-white px-6 py-16 text-center">
        <ShoppingBag
          className="mx-auto size-12 text-muted-foreground"
          strokeWidth={1.5}
        />
        <h2 className="mt-4 text-xl font-black uppercase">
          Your cart is empty
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Explore our latest garments with fast nationwide Cash on Delivery.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-11 items-center gap-2 bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
        >
          <span>Shop Collection</span>
          <ArrowRight className="size-4" strokeWidth={1.9} />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-8 border border-border bg-white divide-y divide-border">
        {items.map((item) => (
          <div
            key={item.variantId}
            className="flex gap-4 p-4 sm:p-5 items-start sm:items-center"
          >
            <Link
              href={`/product/${item.productSlug}`}
              className="relative h-24 w-20 shrink-0 border border-border bg-background overflow-hidden"
            >
              <ShopImage
                src={item.imageUrl}
                alt={item.productName}
                fill
                sizes="80px"
                className="object-cover object-top"
              />
            </Link>

            <div className="flex-1 min-w-0">
              <Link
                href={`/product/${item.productSlug}`}
                className="text-sm font-bold hover:underline"
              >
                {item.productName}
              </Link>
              <p className="mt-1 text-xs text-muted-foreground">
                Size {item.size} · {item.colour} · SKU {item.sku}
              </p>
              <p className="mt-1 text-xs font-bold tabular-nums">
                {formatBdtPaisa(item.unitPrice)} each
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="inline-flex items-center border border-border">
                <button
                  type="button"
                  onClick={() => updateQty(item.variantId, item.qty - 1)}
                  aria-label="Decrease quantity"
                  className="inline-flex size-10 items-center justify-center hover:bg-muted"
                >
                  <Minus className="size-3.5" strokeWidth={2} />
                </button>
                <span className="w-9 text-center text-xs font-bold tabular-nums">
                  {item.qty}
                </span>
                <button
                  type="button"
                  onClick={() => updateQty(item.variantId, item.qty + 1)}
                  disabled={item.qty >= item.stockQty}
                  aria-label="Increase quantity"
                  className="inline-flex size-10 items-center justify-center hover:bg-muted disabled:opacity-40"
                >
                  <Plus className="size-3.5" strokeWidth={2} />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-black tabular-nums">
                  {formatBdtPaisa(item.unitPrice * item.qty)}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(item.variantId)}
                  aria-label={`Remove ${item.productName}`}
                  className="inline-flex size-9 items-center justify-center text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" strokeWidth={1.9} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <aside className="lg:col-span-4 border border-border bg-white p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-extrabold uppercase tracking-wider border-b border-border pb-3">
          Order Summary
        </h2>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-bold tabular-nums">
            {formatBdtPaisa(subtotalPaisa)}
          </span>
        </div>

        <div className="border-t border-border pt-3 text-xs text-muted-foreground space-y-1">
          <p>
            Inside Dhaka:{" "}
            <strong className="text-foreground">
              {formatBdtPaisa(publicSettings.deliveryCharges.insideDhakaPaisa)}
            </strong>
          </p>
          <p>
            Outside Dhaka:{" "}
            <strong className="text-foreground">
              {formatBdtPaisa(publicSettings.deliveryCharges.outsideDhakaPaisa)}
            </strong>
          </p>
          {publicSettings.deliveryCharges.freeDeliveryThresholdPaisa && (
            <p>
              Free delivery on orders over{" "}
              <strong className="text-foreground">
                {formatBdtPaisa(
                  publicSettings.deliveryCharges.freeDeliveryThresholdPaisa,
                )}
              </strong>
              .
            </p>
          )}
        </div>

        <Button
          size="lg"
          className="w-full"
          render={<Link href={user ? "/checkout" : "/login?next=/checkout"} />}
        >
          <span>{user ? "Proceed to Checkout" : "Sign In to Checkout"}</span>
          <ArrowRight className="size-4" strokeWidth={1.9} />
        </Button>
      </aside>
    </div>
  );
}
