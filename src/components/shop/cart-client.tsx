"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { ShopImage } from "@/components/shop/shop-image";
import { formatBdtPaisa, type PublicSettingsDto } from "@/lib/contracts";

const CTA =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-[1.5px] border-black bg-black px-6 text-sm font-extrabold text-white transition-colors hover:bg-white hover:text-black";
const STEP =
  "inline-flex size-11 items-center justify-center text-black disabled:opacity-30";

export function CartClient({
  publicSettings,
}: {
  publicSettings: PublicSettingsDto;
}) {
  const { items, subtotalPaisa, updateQty, removeItem } = useCart();
  const d = publicSettings.deliveryCharges;
  const threshold = d.freeDeliveryThresholdPaisa;

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-black/15 bg-white px-6 py-20 text-center shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white">
        <ShoppingBag className="mx-auto size-10 text-black" strokeWidth={1.5} />
        <h2 className="mt-4 text-xl font-extrabold text-black">
          Your cart is empty
        </h2>
        <p className="mt-2 mb-6 text-sm text-neutral-600">
          Cash on Delivery is available nationwide.
        </p>
        <Link href="/shop" className={CTA}>
          Shop collection <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
      <ul className="divide-y divide-black/10 rounded-2xl border border-black/15 bg-white px-4 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:px-6 lg:col-span-8">
        {items.map((item) => (
          <li key={item.variantId} className="flex gap-4 py-5">
            <Link
              href={`/product/${item.productSlug}`}
              className="relative h-32 w-24 shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50"
            >
              <ShopImage
                src={item.imageUrl}
                alt={item.productName}
                fill
                sizes="96px"
                className="object-cover object-top"
              />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/product/${item.productSlug}`}
                    className="line-clamp-2 font-bold text-black hover:underline"
                  >
                    {item.productName}
                  </Link>
                  <p className="mt-1 text-sm text-neutral-600">
                    Size {item.size}, {item.colour}
                  </p>
                  <p className="text-sm text-neutral-600 tabular-nums">
                    {formatBdtPaisa(item.unitPrice)} each
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.variantId)}
                  aria-label={`Remove ${item.productName}`}
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-black hover:text-white"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-xl border border-black/20 bg-white">
                  <button
                    type="button"
                    onClick={() => updateQty(item.variantId, item.qty - 1)}
                    aria-label="Decrease quantity"
                    className={STEP}
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold text-black tabular-nums">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.variantId, item.qty + 1)}
                    disabled={item.qty >= item.stockQty}
                    aria-label="Increase quantity"
                    className={STEP}
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
                <span className="text-lg font-black text-black tabular-nums">
                  {formatBdtPaisa(item.unitPrice * item.qty)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="space-y-5 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:p-6 lg:sticky lg:top-24 lg:col-span-4">
        <h2 className="text-xl font-black text-black">Order summary</h2>
        {threshold ? (
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-black">
              {subtotalPaisa >= threshold
                ? "You get free delivery"
                : `Add ${formatBdtPaisa(threshold - subtotalPaisa)} more for free delivery`}
            </p>
            <div className="h-2 overflow-hidden rounded-full bg-black/15">
              <div
                className="h-full bg-black transition-all"
                style={{
                  width: `${Math.min(100, (subtotalPaisa / threshold) * 100)}%`,
                }}
              />
            </div>
          </div>
        ) : null}
        <div className="flex justify-between border-t border-black/10 pt-4 text-lg font-black text-black tabular-nums">
          <span>Subtotal</span>
          <span>{formatBdtPaisa(subtotalPaisa)}</span>
        </div>
        <p className="text-sm text-neutral-600">
          Delivery: {formatBdtPaisa(d.insideDhakaPaisa)} Inside Dhaka,{" "}
          {formatBdtPaisa(d.outsideDhakaPaisa)} Outside Dhaka.
        </p>
        <Link href="/checkout" className={`${CTA} w-full`}>
          Proceed to checkout <ArrowRight className="size-4" />
        </Link>
      </aside>
    </div>
  );
}
