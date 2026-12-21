"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, PackageSearch } from "lucide-react";
import { formatBdtPaisa, type OrderConfirmationDto } from "@/lib/contracts";
import { trackShopFunnelEvent } from "@/lib/tracking";

function subscribeNoop() {
  return () => {};
}

function getLastOrderRaw(): string | null {
  try {
    return window.sessionStorage.getItem("hefly_last_order");
  } catch {
    return null;
  }
}

function getLastOrderServer(): string | null {
  return null;
}

function OrderSuccessBody() {
  const sp = useSearchParams();
  const queryOrder = sp.get("order") || "";
  const rawOrder = React.useSyncExternalStore(
    subscribeNoop,
    getLastOrderRaw,
    getLastOrderServer,
  );

  const order = React.useMemo<OrderConfirmationDto | null>(() => {
    if (!rawOrder) return null;
    try {
      const parsed = JSON.parse(rawOrder) as OrderConfirmationDto;
      if (!queryOrder || parsed.orderNumber === queryOrder) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }, [rawOrder, queryOrder]);

  const displayOrderNumber = order?.orderNumber || queryOrder;

  React.useEffect(() => {
    if (!order) return;
    const guardKey = `hefly_purchase_tracked_${order.orderNumber}`;
    try {
      if (window.sessionStorage.getItem(guardKey)) return;
      window.sessionStorage.setItem(guardKey, "1");
    } catch {
      // Ignore storage failures
    }

    trackShopFunnelEvent({
      eventName: "Purchase",
      eventId: order.orderNumber,
      valuePaisa: order.grandTotal,
      contentIds: order.items.map((i) => i.productId),
      numItems: order.items.reduce((acc, i) => acc + i.qty, 0),
      items: order.items.map((i) => ({
        item_id: i.productId,
        item_name: i.nameSnapshot,
        price: Math.round(i.unitPrice / 100),
        quantity: i.qty,
      })),
      sendServerCapi: false,
    });
  }, [order]);

  return (
    <div className="mx-auto max-w-2xl px-3 py-10 sm:px-5">
      <div className="border border-border bg-white p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3 border-b border-border pb-5">
          <CheckCircle2
            className="mt-0.5 size-7 shrink-0 text-success"
            strokeWidth={2}
          />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Order Received
            </p>
            <h1 className="mt-1 text-2xl font-black uppercase tracking-tight">
              Thank You{displayOrderNumber ? ` — ${displayOrderNumber}` : ""}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {order?.paymentMethod === "bkash_manual"
                ? "We received your bKash transaction reference and will verify it shortly."
                : "Our team will call you shortly to confirm your Cash on Delivery order."}
            </p>
          </div>
        </div>

        {order && (
          <div className="space-y-4">
            <ul className="divide-y divide-border border border-border">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 text-sm"
                >
                  <div>
                    <p className="font-bold">{item.nameSnapshot}</p>
                    <p className="text-xs text-muted-foreground">
                      Size {item.size} · {item.colour} × {item.qty}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums">
                    {formatBdtPaisa(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-1.5 text-sm tabular-nums border-t border-border pt-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatBdtPaisa(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span>
                  {order.deliveryCharge === 0
                    ? "Free"
                    : formatBdtPaisa(order.deliveryCharge)}
                </span>
              </div>
              {order.discountTotal > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount</span>
                  <span>-{formatBdtPaisa(order.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 font-black text-base">
                <span>Total</span>
                <span>{formatBdtPaisa(order.grandTotal)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={
              displayOrderNumber
                ? `/track?order=${encodeURIComponent(displayOrderNumber)}`
                : "/track"
            }
            className="inline-flex min-h-11 items-center gap-2 bg-primary px-5 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          >
            <PackageSearch className="size-4" strokeWidth={1.9} />
            <span>Track Order</span>
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center border border-border bg-white px-5 text-xs font-bold uppercase tracking-wider hover:bg-muted"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm">
          Loading order details...
        </div>
      }
    >
      <OrderSuccessBody />
    </React.Suspense>
  );
}
