"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Loader2, PackageSearch } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShopApiError, shopProxyFetch } from "@/lib/api";
import {
  formatBdtPaisa,
  type TrackOrderResponseDto,
} from "@/lib/contracts";

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending Confirmation",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  returned: "Returned",
  delivery_failed: "Delivery Failed",
  cancelled: "Cancelled",
};

function TrackOrderBody() {
  const sp = useSearchParams();
  const initialOrder = sp.get("order") || "";
  const initialPhone = sp.get("phone") || "";

  const [orderNumber, setOrderNumber] = React.useState(initialOrder);
  const [phone, setPhone] = React.useState(initialPhone);
  const [loading, setLoading] = React.useState(
    Boolean(initialOrder && initialPhone),
  );
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<TrackOrderResponseDto | null>(null);

  const performLookup = React.useCallback(async (num: string, ph: string) => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const data = await shopProxyFetch<TrackOrderResponseDto>(
        `/orders/track?orderNumber=${encodeURIComponent(num.trim())}&phone=${encodeURIComponent(ph.trim())}`,
      );
      setResult(data);
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Could not look up that order.";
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
      `/orders/track?orderNumber=${encodeURIComponent(initialOrder.trim())}&phone=${encodeURIComponent(initialPhone.trim())}`,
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
    if (!orderNumber.trim() || !phone.trim()) {
      setError("Enter both your order number and phone number.");
      return;
    }
    await performLookup(orderNumber, phone);
  };

  return (
    <div className="mx-auto max-w-3xl px-3 py-8 sm:px-5 space-y-6">
      <div className="border-b border-border pb-4">
        <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Order Status
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-tight uppercase sm:text-3xl">
          Track Your Order
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="border border-border bg-white p-5 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="track-order">Order Number</Label>
            <Input
              id="track-order"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. HF-10001"
              className="mt-1.5 uppercase"
            />
          </div>
          <div>
            <Label htmlFor="track-phone">Phone Number</Label>
            <Input
              id="track-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="mt-1.5"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 border border-destructive bg-white p-3 text-sm text-destructive"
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

      {result && (
        <div className="border border-border bg-white p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Order {result.orderNumber}
              </p>
              <p className="mt-1 text-xl font-black uppercase">
                {STATUS_LABELS[result.status] || result.status}
              </p>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-xs text-muted-foreground">Grand Total</p>
              <p className="text-lg font-black">
                {formatBdtPaisa(result.grandTotal)}
              </p>
            </div>
          </div>

          {result.trackingCode && (
            <div className="border border-border bg-background/60 p-3.5 text-xs">
              <span className="font-bold uppercase">Courier: </span>
              <span>{result.courierProvider || "Steadfast"} · Tracking Code: </span>
              <strong className="tabular-nums">{result.trackingCode}</strong>
            </div>
          )}

          {/* Status Timeline */}
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Timeline
            </h2>
            <ol className="mt-3 space-y-3 border-l-2 border-border pl-4">
              {result.statusHistory.map((step, i) => (
                <li key={i} className="text-sm">
                  <p className="font-bold uppercase text-xs">
                    {STATUS_LABELS[step.toStatus] || step.toStatus}
                  </p>
                  {step.note && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {step.note}
                    </p>
                  )}
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {new Date(step.createdAt).toLocaleString("en-GB")}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Items */}
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              Items
            </h2>
            <ul className="mt-2 divide-y divide-border border border-border">
              {result.items.map((item) => (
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
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm">
          Loading tracking tool...
        </div>
      }
    >
      <TrackOrderBody />
    </React.Suspense>
  );
}
