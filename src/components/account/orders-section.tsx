"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  Package,
  RefreshCw,
  RotateCcw,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { ShopApiError, shopProxyFetch } from "@/lib/api";
import {
  formatBdtPaisa,
  type CartResponseDto,
  type CustomerOrderDetailDto,
  type CustomerOrderSummaryDto,
  type OrderStatus,
  type ReturnRequestDto,
  type ReturnType,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

const ACTIVE_STATUSES: OrderStatus[] = ["pending", "confirmed", "shipped"];
const STEPS: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered"];
const EXCHANGE_SIZES = ["S", "M", "L", "XL", "XXL"] as const;

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  returned: "Returned",
  delivery_failed: "Delivery Failed",
  cancelled: "Cancelled",
};

type OrderFilter = "all" | "active" | "delivered" | "cancelled";

export function OrdersSection({
  orders,
  meta,
  onPageChange,
  returns,
  onReturnCreated,
  compact = false,
  onViewAll,
}: {
  orders: CustomerOrderSummaryDto[];
  meta?: { page: number; limit: number; total: number; totalPages: number };
  onPageChange?: (page: number) => void;
  returns: ReturnRequestDto[];
  onReturnCreated: (created: ReturnRequestDto) => void;
  compact?: boolean;
  onViewAll?: () => void;
}) {
  const { hydrateServerCart } = useCart();

  const [filter, setFilter] = React.useState<OrderFilter>("all");
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [detailsById, setDetailsById] = React.useState<
    Record<string, CustomerOrderDetailDto>
  >({});
  const [loadingDetailId, setLoadingDetailId] = React.useState<string | null>(
    null,
  );
  const [reorderingId, setReorderingId] = React.useState<string | null>(null);

  // Return / Exchange dialog state
  const [returnOrder, setReturnOrder] =
    React.useState<CustomerOrderSummaryDto | null>(null);
  const [returnType, setReturnType] = React.useState<ReturnType>("exchange");
  const [selectedOrderItemId, setSelectedOrderItemId] = React.useState("");
  const [desiredSize, setDesiredSize] = React.useState("L");
  const [returnReason, setReturnReason] = React.useState("");
  const [returnSubmitting, setReturnSubmitting] = React.useState(false);

  const filtered = React.useMemo(() => {
    const list = compact ? orders.slice(0, 2) : orders;
    if (compact || filter === "all") return list;
    if (filter === "active") {
      return list.filter((o) => ACTIVE_STATUSES.includes(o.status));
    }
    if (filter === "delivered") {
      return list.filter((o) => o.status === "delivered");
    }
    return list.filter(
      (o) =>
        o.status === "cancelled" ||
        o.status === "returned" ||
        o.status === "delivery_failed",
    );
  }, [orders, filter, compact]);

  const returnByOrderId = React.useMemo(() => {
    const map = new Map<string, ReturnRequestDto>();
    for (const r of returns) {
      if (!map.has(r.orderId)) map.set(r.orderId, r);
    }
    return map;
  }, [returns]);

  const toggleDetails = async (orderId: string) => {
    if (expandedId === orderId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(orderId);
    if (detailsById[orderId]) return;

    setLoadingDetailId(orderId);
    try {
      const detail = await shopProxyFetch<CustomerOrderDetailDto>(
        `/account/orders/${orderId}`,
      );
      setDetailsById((prev) => ({ ...prev, [orderId]: detail }));
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Could not load order details.";
      toast.error(msg);
    } finally {
      setLoadingDetailId(null);
    }
  };

  const handleReorder = async (orderId: string) => {
    setReorderingId(orderId);
    try {
      const cart = await shopProxyFetch<CartResponseDto>(
        `/account/orders/${orderId}/reorder`,
        { method: "POST" },
      );
      hydrateServerCart(cart, { openDrawer: true });
      toast.success("Items added to your cart.");
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Could not reorder this order.";
      toast.error(msg);
    } finally {
      setReorderingId(null);
    }
  };

  const openReturnDialog = (order: CustomerOrderSummaryDto) => {
    setReturnOrder(order);
    setReturnType("exchange");
    setSelectedOrderItemId(order.items[0]?.id ?? "");
    setDesiredSize(order.items[0]?.size || "L");
    setReturnReason("");
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnOrder) return;
    const item =
      returnOrder.items.find((i) => i.id === selectedOrderItemId) ??
      returnOrder.items[0];
    if (!item) return;

    if (returnReason.trim().length < 4) {
      toast.error("Please enter a brief reason (at least 4 characters).");
      return;
    }

    setReturnSubmitting(true);
    try {
      const created = await shopProxyFetch<ReturnRequestDto>(
        "/account/returns",
        {
          method: "POST",
          body: JSON.stringify({
            orderId: returnOrder.id,
            type: returnType,
            reason: returnReason.trim(),
            items: [
              {
                orderItemId: item.id,
                variantId: item.variantId,
                qty: 1,
                ...(returnType === "exchange" ? { desiredSize } : {}),
              },
            ],
          }),
        },
      );
      onReturnCreated(created);
      setReturnOrder(null);
      toast.success("Return / exchange request submitted.");
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Could not submit request.";
      toast.error(msg);
    } finally {
      setReturnSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-black uppercase tracking-tight">
          {compact ? "Recent Orders" : `My Orders (${orders.length})`}
        </h2>
        {compact && onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-bold uppercase tracking-wider underline underline-offset-4 hover:text-muted-foreground"
          >
            View All Orders
          </button>
        )}
      </div>

      {!compact && (
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "All"],
              ["active", "Active"],
              ["delivered", "Delivered"],
              ["cancelled", "Cancelled"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={cn(
                "min-h-10 border px-3.5 text-xs font-bold uppercase tracking-wider transition-colors",
                filter === key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white hover:bg-muted",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="border border-border bg-white px-5 py-10 text-center space-y-3">
          <Package
            className="mx-auto size-9 text-muted-foreground"
            strokeWidth={1.6}
          />
          <p className="text-sm font-bold uppercase">No orders found</p>
          <p className="text-xs text-muted-foreground">
            Your placed orders and live delivery steps will show up here.
          </p>
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center justify-center bg-primary px-5 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          >
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const stepIdx = STEPS.indexOf(order.status);
            const isOpen = expandedId === order.id;
            const detail = detailsById[order.id];
            const existingReturn = returnByOrderId.get(order.id);

            return (
              <article
                key={order.id}
                className="border border-border bg-white p-4 sm:p-5 space-y-4"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <p className="text-sm font-black tracking-tight tabular-nums">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {existingReturn && (
                      <span className="border border-border bg-background px-2 py-1 text-[10px] font-bold uppercase">
                        {existingReturn.type}: {existingReturn.status}
                      </span>
                    )}
                    <span
                      className={cn(
                        "border px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider",
                        order.status === "delivered"
                          ? "border-success bg-success/10 text-success"
                          : order.status === "cancelled" ||
                              order.status === "delivery_failed"
                            ? "border-destructive bg-destructive/10 text-destructive"
                            : "border-primary bg-primary text-primary-foreground",
                      )}
                    >
                      {STATUS_LABELS[order.status]}
                    </span>
                  </div>
                </div>

                {/* 4-step progress bar */}
                {stepIdx >= 0 && (
                  <div>
                    <div className="grid grid-cols-4 gap-1">
                      {STEPS.map((st, idx) => (
                        <div
                          key={st}
                          className={cn(
                            "h-1.5",
                            idx <= stepIdx ? "bg-primary" : "bg-muted",
                          )}
                        />
                      ))}
                    </div>
                    <div className="mt-1.5 grid grid-cols-4 gap-1 text-[10px] font-bold uppercase tracking-wider">
                      {STEPS.map((st, idx) => (
                        <span
                          key={st}
                          className={cn(
                            idx <= stepIdx
                              ? "text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          {STATUS_LABELS[st]}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Items */}
                <ul className="divide-y divide-border/70">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-3 py-2.5"
                    >
                      <div className="relative h-14 w-12 shrink-0 border border-border bg-background overflow-hidden">
                        {item.imageUrlSnapshot ? (
                          <Image
                            src={item.imageUrlSnapshot}
                            alt={item.nameSnapshot}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {item.nameSnapshot}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Size {item.size} · {item.colour} × {item.qty}
                        </p>
                      </div>
                      <span className="text-sm font-bold tabular-nums">
                        {formatBdtPaisa(item.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Footer row */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                  <div className="tabular-nums">
                    <span className="text-xs text-muted-foreground uppercase mr-2">
                      {order.paymentMethod === "bkash_manual"
                        ? "bKash Manual"
                        : "COD"}
                    </span>
                    <strong className="text-base font-black">
                      {formatBdtPaisa(order.grandTotal)}
                    </strong>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={reorderingId === order.id}
                      onClick={() => handleReorder(order.id)}
                    >
                      {reorderingId === order.id ? (
                        <Loader2
                          className="size-3.5 animate-spin"
                          strokeWidth={2}
                        />
                      ) : (
                        <RefreshCw className="size-3.5" strokeWidth={1.9} />
                      )}
                      <span>Reorder</span>
                    </Button>

                    {order.status === "delivered" && !existingReturn && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openReturnDialog(order)}
                      >
                        <RotateCcw className="size-3.5" strokeWidth={1.9} />
                        <span>Return / Exchange</span>
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => toggleDetails(order.id)}
                    >
                      {isOpen ? (
                        <>
                          <ChevronUp className="size-3.5" strokeWidth={1.9} />
                          <span>Hide Details</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="size-3.5" strokeWidth={1.9} />
                          <span>Details</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Expanded detail drawer */}
                {isOpen && (
                  <div className="border-t border-border bg-background/40 p-4 space-y-4">
                    {loadingDetailId === order.id || !detail ? (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Loader2
                          className="size-4 animate-spin"
                          strokeWidth={2}
                        />
                        <span>Loading order timeline...</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                            Status Timeline
                          </h3>
                          <ol className="mt-2.5 space-y-2.5 border-l-2 border-border pl-3.5 text-xs">
                            {detail.statusHistory.map((step, idx) => (
                              <li key={idx}>
                                <p className="font-bold uppercase">
                                  {STATUS_LABELS[step.toStatus]}
                                </p>
                                {step.note && (
                                  <p className="text-muted-foreground">
                                    {step.note}
                                  </p>
                                )}
                                <p className="text-[11px] text-muted-foreground">
                                  {new Date(step.createdAt).toLocaleString(
                                    "en-GB",
                                  )}
                                </p>
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div className="space-y-3 text-xs">
                          <div>
                            <h3 className="font-extrabold uppercase tracking-wider text-muted-foreground">
                              Delivery Address
                            </h3>
                            <p className="mt-1 font-semibold">
                              {detail.shippingSnapshot.recipientName} ·{" "}
                              {detail.shippingSnapshot.phone}
                            </p>
                            <p className="text-muted-foreground">
                              {detail.shippingSnapshot.addressLine},{" "}
                              {detail.shippingSnapshot.area},{" "}
                              {detail.shippingSnapshot.district}
                            </p>
                          </div>

                          <div className="border-t border-border pt-2.5 space-y-1 tabular-nums">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                Subtotal
                              </span>
                              <span>{formatBdtPaisa(detail.subtotal)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                Delivery
                              </span>
                              <span>
                                {detail.deliveryCharge === 0
                                  ? "Free"
                                  : formatBdtPaisa(detail.deliveryCharge)}
                              </span>
                            </div>
                            {detail.discountTotal > 0 && (
                              <div className="flex justify-between text-success">
                                <span>Discount</span>
                                <span>
                                  -{formatBdtPaisa(detail.discountTotal)}
                                </span>
                              </div>
                            )}
                            <div className="flex justify-between font-black pt-1 border-t border-border">
                              <span>Total ({detail.paymentStatus})</span>
                              <span>{formatBdtPaisa(detail.grandTotal)}</span>
                            </div>
                          </div>

                          {detail.trackingCode && (
                            <div className="pt-1">
                              <Link
                                href={`/track?order=${encodeURIComponent(detail.orderNumber)}&phone=${encodeURIComponent(detail.shippingSnapshot.phone)}`}
                                className="inline-flex min-h-10 items-center gap-2 border border-primary bg-white px-3 text-xs font-bold uppercase tracking-wider hover:bg-primary hover:text-primary-foreground"
                              >
                                <Truck className="size-3.5" strokeWidth={1.9} />
                                <span>
                                  Track Courier ({detail.trackingCode})
                                </span>
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Submitted Return/Exchange Requests */}
      {!compact && meta && onPageChange && (
        <Pagination
          page={meta.page}
          limit={meta.limit}
          total={meta.total}
          totalPages={meta.totalPages}
          onPageChange={onPageChange}
        />
      )}

      {!compact && returns.length > 0 && (
        <div className="border border-border bg-white p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-extrabold uppercase tracking-wider">
            Return &amp; Exchange Requests ({returns.length})
          </h3>
          <ul className="divide-y divide-border text-xs">
            {returns.map((ret) => (
              <li
                key={ret.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <div>
                  <p className="font-bold uppercase">
                    {ret.type} · {ret.status}
                  </p>
                  <p className="text-muted-foreground">{ret.reason}</p>
                  {ret.adminNote && (
                    <p className="mt-0.5 font-medium text-foreground">
                      Note: {ret.adminNote}
                    </p>
                  )}
                </div>
                <span className="text-muted-foreground">
                  {new Date(ret.createdAt).toLocaleDateString("en-GB")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Return / Exchange Dialog */}
      <Dialog
        open={Boolean(returnOrder)}
        onOpenChange={(open) => {
          if (!open) setReturnOrder(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="uppercase tracking-wider">
              Request Return / Exchange — {returnOrder?.orderNumber}
            </DialogTitle>
          </DialogHeader>

          {returnOrder && (
            <form onSubmit={handleSubmitReturn} className="space-y-4">
              <div>
                <Label>Request Type</Label>
                <RadioGroup
                  value={returnType}
                  onValueChange={(val) =>
                    setReturnType(val === "return" ? "return" : "exchange")
                  }
                  className="mt-2 grid grid-cols-2 gap-2"
                >
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 border border-border px-3 text-xs font-bold uppercase">
                    <RadioGroupItem value="exchange" />
                    <span>Exchange</span>
                  </label>
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 border border-border px-3 text-xs font-bold uppercase">
                    <RadioGroupItem value="return" />
                    <span>Return</span>
                  </label>
                </RadioGroup>
              </div>

              <div>
                <Label htmlFor="ret-item">Item</Label>
                <select
                  id="ret-item"
                  value={selectedOrderItemId}
                  onChange={(e) => setSelectedOrderItemId(e.target.value)}
                  className="mt-1.5 min-h-11 w-full border border-input bg-white px-3 text-sm"
                >
                  {returnOrder.items.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.nameSnapshot} (Size {i.size} · {i.colour})
                    </option>
                  ))}
                </select>
              </div>

              {returnType === "exchange" && (
                <div>
                  <Label>Desired Size</Label>
                  <div className="mt-2 grid grid-cols-5 gap-1.5">
                    {EXCHANGE_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setDesiredSize(sz)}
                        className={cn(
                          "min-h-10 border text-xs font-bold uppercase",
                          desiredSize === sz
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-white hover:bg-muted",
                        )}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="ret-reason">Reason</Label>
                <Textarea
                  id="ret-reason"
                  required
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="Describe size issue or item concern..."
                  className="mt-1.5"
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={returnSubmitting}
                  className="flex-1"
                >
                  {returnSubmitting && (
                    <Loader2
                      className="size-4 animate-spin"
                      strokeWidth={2}
                    />
                  )}
                  <span>
                    {returnSubmitting ? "Submitting..." : "Submit Request"}
                  </span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setReturnOrder(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
