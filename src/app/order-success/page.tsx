"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  PackageSearch,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { ShopImage } from "@/components/shop/shop-image";
import { ShopApiError, shopProxyFetch } from "@/lib/api";
import { formatBdtPaisa, type OrderReceiptDto } from "@/lib/contracts";
import { trackShopFunnelEvent } from "@/lib/tracking";

function OrderSuccessBody() {
  const sp = useSearchParams();
  const orderParam = sp.get("order")?.trim() || "";
  const receiptParam = sp.get("receipt")?.trim() || "";
  const queryKey = orderParam && receiptParam ? `${orderParam}:${receiptParam}` : "";

  const [lookupState, setLookupState] = React.useState<{
    key: string;
    receipt: OrderReceiptDto | null;
    error: string | null;
  }>({ key: "", receipt: null, error: null });
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!queryKey) return;

    let active = true;
    shopProxyFetch<OrderReceiptDto>(
      `/orders/receipt?order=${encodeURIComponent(orderParam)}&receipt=${encodeURIComponent(receiptParam)}`,
    )
      .then((data) => {
        if (!active) return;
        setLookupState({ key: queryKey, receipt: data, error: null });
      })
      .catch((err) => {
        if (!active) return;
        const msg =
          err instanceof ShopApiError
            ? err.message
            : "We could not load that order receipt.";
        setLookupState({ key: queryKey, receipt: null, error: msg });
      });

    return () => {
      active = false;
    };
  }, [queryKey, orderParam, receiptParam]);

  const loading = Boolean(queryKey && lookupState.key !== queryKey);
  const receipt =
    queryKey && lookupState.key === queryKey ? lookupState.receipt : null;
  const lookupError = !queryKey
    ? orderParam
      ? "This receipt link is incomplete or has expired. Use Order Tracking to view live order details."
      : "No order reference was provided."
    : lookupState.key === queryKey
      ? lookupState.error
      : null;

  React.useEffect(() => {
    if (!receipt) return;
    const guardKey = `hefly_purchase_tracked_${receipt.orderNumber}`;
    try {
      if (window.sessionStorage.getItem(guardKey)) return;
      window.sessionStorage.setItem(guardKey, "1");
    } catch {
      // Ignore storage failures
    }

    trackShopFunnelEvent({
      eventName: "Purchase",
      eventId: receipt.orderNumber,
      valuePaisa: receipt.grandTotal,
      contentIds: receipt.items.map((i) => i.productId),
      numItems: receipt.items.reduce((acc, i) => acc + i.qty, 0),
      items: receipt.items.map((i) => ({
        item_id: i.productId,
        item_name: i.nameSnapshot,
        price: Math.round(i.unitPrice / 100),
        quantity: i.qty,
      })),
      sendServerCapi: false,
    });
  }, [receipt]);

  const handleCopyOrderNumber = async () => {
    const code = receipt?.orderNumber || orderParam;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Order number copied");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy order number.");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-3 py-10 sm:px-5">
        <div className="border border-border bg-white p-6 sm:p-8 space-y-5">
          <div className="h-8 w-2/3 bg-muted animate-pulse" />
          <div className="h-4 w-1/2 bg-muted animate-pulse" />
          <div className="h-28 w-full bg-muted animate-pulse" />
          <div className="h-24 w-full bg-muted animate-pulse" />
        </div>
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="mx-auto max-w-xl px-3 py-10 sm:px-5">
        <div className="border border-border bg-white p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3 border-b border-border pb-4">
            <AlertCircle
              className="mt-0.5 size-6 shrink-0 text-muted-foreground"
              strokeWidth={1.9}
            />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Order Receipt
              </p>
              <h1 className="mt-1 text-xl font-black uppercase tracking-tight">
                {orderParam ? `Order ${orderParam}` : "Receipt Unavailable"}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {lookupError ||
                  "Use your order number and phone number to check your order status anytime."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={
                orderParam
                  ? `/track-order?order=${encodeURIComponent(orderParam)}`
                  : "/track-order"
              }
              className="inline-flex min-h-11 items-center gap-2 bg-primary px-5 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
            >
              <PackageSearch className="size-4" strokeWidth={1.9} />
              <span>Track Order</span>
            </Link>
            <Link
              href="/shop"
              className="inline-flex min-h-11 items-center gap-2 border border-border bg-white px-5 text-xs font-bold uppercase tracking-wider hover:bg-muted"
            >
              <ShoppingBag className="size-4" strokeWidth={1.9} />
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const expectedEta =
    receipt.deliveryZone === "inside_dhaka"
      ? "24–48 hours inside Dhaka"
      : "3–5 business days outside Dhaka";

  return (
    <div className="mx-auto max-w-2xl px-3 py-10 sm:px-5">
      <div className="border border-border bg-white p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3 border-b border-border pb-5">
          <CheckCircle2
            className="mt-0.5 size-7 shrink-0 text-success"
            strokeWidth={2}
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Order Confirmed &amp; Received
            </p>
            <h1 className="mt-1 text-2xl font-black uppercase tracking-tight">
              Thank You, {receipt.shippingName}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {receipt.paymentMethod === "bkash_manual"
                ? "We received your bKash transaction reference and will verify it shortly."
                : "Our team will call you briefly to confirm your Cash on Delivery order before dispatch."}
            </p>
          </div>
        </div>

        {/* Copyable Order Number + Payment/Delivery Summary */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 border border-border bg-background/50 p-4">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Order Number
            </p>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black tabular-nums">
                {receipt.orderNumber}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyOrderNumber()}
                aria-label="Copy order number"
                className="inline-flex min-h-9 items-center gap-1 border border-border bg-white px-2.5 text-[11px] font-bold uppercase hover:bg-muted"
              >
                {copied ? (
                  <Check className="size-3.5 text-success" strokeWidth={2} />
                ) : (
                  <Copy className="size-3.5" strokeWidth={1.9} />
                )}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          <div className="space-y-1 sm:text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              {receipt.paymentMethod === "cod"
                ? "Cash on Delivery Payable"
                : "bKash Manual Total"}
            </p>
            <p className="text-lg font-black tabular-nums">
              {formatBdtPaisa(receipt.grandTotal)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs border border-border p-4">
          <div>
            <p className="font-extrabold uppercase tracking-wider text-muted-foreground">
              Delivery Address
            </p>
            <p className="mt-1 font-bold text-sm">{receipt.shippingName}</p>
            <p className="text-muted-foreground tabular-nums">
              {receipt.maskedPhone}
            </p>
            <p className="mt-1 leading-relaxed">{receipt.shippingAddress}</p>
          </div>
          <div>
            <p className="font-extrabold uppercase tracking-wider text-muted-foreground">
              Estimated Delivery
            </p>
            <p className="mt-1 font-bold text-sm">{expectedEta}</p>
            {(receipt.courierName || receipt.courierProvider) && (
              <p className="mt-1.5 text-xs">
                <span className="font-bold uppercase">Courier:</span>{" "}
                {receipt.courierName || receipt.courierProvider}
                {(receipt.courierTrackingCode || receipt.trackingCode) && (
                  <>
                    {" "}
                    · Tracking:{" "}
                    <strong className="tabular-nums">
                      {receipt.courierTrackingCode || receipt.trackingCode}
                    </strong>
                  </>
                )}
              </p>
            )}
            <p className="mt-1 text-muted-foreground">
              Keep your order number handy to track courier progress.
            </p>
          </div>
        </div>

        {/* Itemized Summary */}
        <div className="space-y-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
            Items Ordered ({receipt.items.reduce((acc, i) => acc + i.qty, 0)})
          </h2>
          <ul className="divide-y divide-border border border-border">
            {receipt.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 p-3 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-14 w-12 shrink-0 border border-border bg-background overflow-hidden">
                    <ShopImage
                      src={item.imageUrlSnapshot}
                      alt={item.nameSnapshot}
                      fill
                      sizes="48px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-bold">{item.nameSnapshot}</p>
                    <p className="text-xs text-muted-foreground">
                      Size {item.size} · {item.colour} × {item.qty}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-bold tabular-nums">
                  {formatBdtPaisa(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-1.5 text-sm tabular-nums border-t border-border pt-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatBdtPaisa(receipt.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span>
                {receipt.deliveryCharge === 0
                  ? "Free"
                  : formatBdtPaisa(receipt.deliveryCharge)}
              </span>
            </div>
            {receipt.discountTotal > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount</span>
                <span>-{formatBdtPaisa(receipt.discountTotal)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-2 font-black text-base">
              <span>Total</span>
              <span>{formatBdtPaisa(receipt.grandTotal)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={`/track-order?order=${encodeURIComponent(receipt.orderNumber)}`}
            className="inline-flex min-h-11 items-center gap-2 bg-primary px-5 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          >
            <PackageSearch className="size-4" strokeWidth={1.9} />
            <span>Track This Order</span>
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
        <div className="mx-auto max-w-2xl px-3 py-10 sm:px-5">
          <div className="border border-border bg-white p-6 sm:p-8 space-y-4">
            <div className="h-8 w-2/3 bg-muted animate-pulse" />
            <div className="h-24 w-full bg-muted animate-pulse" />
          </div>
        </div>
      }
    >
      <OrderSuccessBody />
    </React.Suspense>
  );
}
