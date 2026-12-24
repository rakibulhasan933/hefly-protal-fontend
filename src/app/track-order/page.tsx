"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Loader2, PackageSearch } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import {
  OrderReceiptPrintSheet,
  ReceiptActions,
} from "@/components/shop/order-receipt-print";
import { ShopImage } from "@/components/shop/shop-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShopApiError, shopProxyFetch } from "@/lib/api";
import {
  formatBdtPaisa,
  isValidBdPhone,
  type OrderReceiptDto,
  type TrackOrderResponseDto,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending Confirmation",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  returned: "Returned",
  delivery_failed: "Delivery Failed",
  cancelled: "Cancelled",
};

function toReceiptDto(track: TrackOrderResponseDto): OrderReceiptDto {
  return {
    orderNumber: track.orderNumber,
    status: track.status,
    subtotal: track.subtotal,
    deliveryCharge: track.deliveryCharge,
    discountTotal: track.discountTotal,
    grandTotal: track.grandTotal,
    paymentMethod: track.paymentMethod,
    paymentStatus: track.paymentStatus,
    deliveryZone: track.deliveryZone ?? "inside_dhaka",
    shippingName: track.shippingName || "Valued Customer",
    maskedPhone: track.maskedPhone || "",
    shippingAddress: track.shippingAddress || "",
    courierProvider: track.courierProvider,
    courierName: track.courierName,
    courierMode: track.courierMode,
    courierTrackingCode: track.courierTrackingCode,
    trackingCode: track.trackingCode,
    createdAt: track.createdAt,
    items: track.items.map((it) => ({
      ...it,
      productId: it.id,
      variantId: it.id,
    })),
  };
}

function TrackOrderBody() {
  const sp = useSearchParams();
  const { publicSettings } = useCart();
  const initialOrder = sp.get("order") || "";
  const initialPhone = sp.get("phone") || "";

  const [orderNumber, setOrderNumber] = React.useState(initialOrder);
  const [phone, setPhone] = React.useState(initialPhone);
  const [loading, setLoading] = React.useState(
    Boolean(initialOrder && initialPhone),
  );
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<{
    orderNumber?: string;
    phone?: string;
  }>({});
  const [result, setResult] = React.useState<TrackOrderResponseDto | null>(null);

  const performLookup = React.useCallback(async (num: string, ph: string) => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const data = await shopProxyFetch<TrackOrderResponseDto>(
        `/orders/track?orderNumber=${encodeURIComponent(num.trim().toUpperCase())}&phone=${encodeURIComponent(ph.trim())}`,
      );
      setResult(data);
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.statusCode === 429
            ? "Too many tracking attempts. Please wait a few minutes and try again."
            : err.message
          : "Could not look up that order. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!initialOrder || !initialPhone) return;
    let active = true;
    shopProxyFetch<TrackOrderResponseDto>(
      `/orders/track?orderNumber=${encodeURIComponent(initialOrder.trim().toUpperCase())}&phone=${encodeURIComponent(initialPhone.trim())}`,
    )
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((err) => {
        if (!active) return;
        const msg =
          err instanceof ShopApiError
            ? err.message
            : "Could not look up that order.";
        setError(msg);
        toast.error(msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialOrder, initialPhone]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOrder = orderNumber.trim().toUpperCase();
    const cleanPhone = phone.replace(/[^\d+]/g, "");

    const errs: { orderNumber?: string; phone?: string } = {};
    if (!/^HF-\d+$/i.test(cleanOrder)) {
      errs.orderNumber = "Enter a valid order number (e.g. HF-10001).";
    }
    if (!isValidBdPhone(cleanPhone)) {
      errs.phone = "Enter the 11-digit BD mobile number used on the order.";
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      const firstMsg =
        errs.orderNumber || errs.phone || "Check your order details.";
      setError(firstMsg);
      toast.error(firstMsg);
      return;
    }

    setFieldErrors({});
    await performLookup(cleanOrder, cleanPhone);
  };

  const receiptDto = React.useMemo(
    () => (result ? toReceiptDto(result) : null),
    [result],
  );

  return (
    <>
      <div
        className={cn(
          receiptDto && "no-print",
          "mx-auto max-w-3xl space-y-6 px-3 py-8 sm:px-5",
        )}
      >
        <div className="border-b border-black/15 pb-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-700">
            Order Status
          </p>
          <h1 className="mt-1 text-2xl font-black uppercase tracking-tight text-black sm:text-3xl">
            Track Your Order
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="track-order">Order Number</Label>
              <Input
                id="track-order"
                required
                aria-invalid={Boolean(fieldErrors.orderNumber)}
                value={orderNumber}
                onChange={(e) => {
                  setOrderNumber(e.target.value);
                  setFieldErrors((p) => ({ ...p, orderNumber: undefined }));
                }}
                placeholder="e.g. HF-10001"
                className={cn(
                  "mt-1.5 uppercase",
                  fieldErrors.orderNumber && "border-destructive",
                )}
              />
              {fieldErrors.orderNumber && (
                <p className="mt-1 text-xs font-medium text-destructive">
                  {fieldErrors.orderNumber}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="track-phone">Phone Number</Label>
              <Input
                id="track-phone"
                type="tel"
                required
                aria-invalid={Boolean(fieldErrors.phone)}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setFieldErrors((p) => ({ ...p, phone: undefined }));
                }}
                placeholder="01XXXXXXXXX"
                className={cn(
                  "mt-1.5",
                  fieldErrors.phone && "border-destructive",
                )}
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-xs font-medium text-destructive">
                  {fieldErrors.phone}
                </p>
              )}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive bg-rose-50/70 p-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" disabled={loading}>
            {loading ? (
              <Loader2 className="size-4 animate-spin" strokeWidth={2} />
            ) : (
              <PackageSearch className="size-4" strokeWidth={1.9} />
            )}
            <span>{loading ? "Checking..." : "Track Order"}</span>
          </Button>
        </form>

        {result && receiptDto && (
          <div className="space-y-6 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-600">
                  Order {result.orderNumber}
                </p>
                <p className="mt-1 text-xl font-black uppercase text-black">
                  {STATUS_LABELS[result.status] || result.status}
                </p>
              </div>
              <div className="text-right tabular-nums">
                <p className="text-xs text-neutral-600">Grand Total</p>
                <p className="text-lg font-black text-black">
                  {formatBdtPaisa(result.grandTotal)}
                </p>
              </div>
            </div>

            <ReceiptActions
              receipt={receiptDto}
              receiptToken={result.receiptToken}
              orderNumber={result.orderNumber}
              publicSettings={publicSettings}
            />

            {(result.courierName ||
              result.courierProvider ||
              result.courierTrackingCode ||
              result.trackingCode) && (
              <div className="space-y-1 rounded-xl border border-black/15 bg-[#cde3fe]/35 p-3.5 text-xs">
                <div>
                  <span className="font-bold uppercase">Courier: </span>
                  <strong>
                    {result.courierName || result.courierProvider || "Assigned"}
                  </strong>
                </div>
                {(result.courierTrackingCode || result.trackingCode) && (
                  <div>
                    <span className="font-bold uppercase">Tracking Code: </span>
                    <strong className="tabular-nums">
                      {result.courierTrackingCode || result.trackingCode}
                    </strong>
                  </div>
                )}
              </div>
            )}

            {/* Status Timeline */}
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-neutral-600">
                Timeline
              </h2>
              <ol className="mt-3 space-y-3 border-l-2 border-black/20 pl-4">
                {result.statusHistory.map((step, i) => (
                  <li key={i} className="text-sm">
                    <p className="text-xs font-bold uppercase text-black">
                      {STATUS_LABELS[step.toStatus] || step.toStatus}
                    </p>
                    {step.note && (
                      <p className="mt-0.5 text-xs text-neutral-600">
                        {step.note}
                      </p>
                    )}
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      {new Date(step.createdAt).toLocaleString("en-GB")}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Items */}
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-neutral-600">
                Items
              </h2>
              <ul className="mt-2 divide-y divide-black/10 rounded-xl border border-black/15">
                {result.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
                        <ShopImage
                          src={item.imageUrlSnapshot}
                          alt={item.nameSnapshot}
                          fill
                          sizes="40px"
                          className="object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-black">
                          {item.nameSnapshot}
                        </p>
                        <p className="text-xs text-neutral-600">
                          Size {item.size} · {item.colour} × {item.qty}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-bold text-black tabular-nums">
                      {formatBdtPaisa(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {receiptDto && (
        <OrderReceiptPrintSheet
          receipt={receiptDto}
          publicSettings={publicSettings}
        />
      )}
    </>
  );
}

export default function TrackOrderPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-3xl space-y-4 px-3 py-8 sm:px-5">
          <div className="h-10 w-56 animate-pulse rounded-lg bg-white/70" />
          <div className="h-44 w-full animate-pulse rounded-2xl border border-black/15 bg-white" />
        </div>
      }
    >
      <TrackOrderBody />
    </React.Suspense>
  );
}
