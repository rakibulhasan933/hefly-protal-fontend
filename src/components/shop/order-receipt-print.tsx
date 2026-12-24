"use client";

import * as React from "react";
import { Check, Loader2, Printer } from "lucide-react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { shopProxyFetch, ShopApiError } from "@/lib/api";
import {
  formatBdtPaisa,
  type OrderReceiptDto,
  type OrderStatus,
  type PaymentStatus,
  type PublicSettingsDto,
} from "@/lib/contracts";
import { getStorefrontOrigin } from "@/lib/pdf-receipt";
import { cn } from "@/lib/utils";

const STATUS_VIEW: Record<
  OrderStatus,
  { label: string; step: number; halted: boolean }
> = {
  pending: { label: "Pending Confirmation", step: 0, halted: false },
  confirmed: { label: "Confirmed", step: 1, halted: false },
  shipped: { label: "Shipped", step: 2, halted: false },
  delivered: { label: "Delivered", step: 3, halted: false },
  returned: { label: "Returned", step: -1, halted: true },
  delivery_failed: { label: "Delivery Failed", step: -1, halted: true },
  cancelled: { label: "Cancelled", step: -1, halted: true },
};

const JOURNEY_STEPS = [
  "Order Placed",
  "Confirmed",
  "Handed to Courier",
  "Delivered",
];

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: "Paid",
  pending_verification: "Pending Verification",
  unpaid: "Unpaid",
  refunded: "Refunded",
};

function paymentMethodLabel(method: OrderReceiptDto["paymentMethod"]): string {
  if (method === "bkash_manual") return "bKash (Manual)";
  if (method === "online") return "Online Payment";
  return "Cash on Delivery";
}

function formatDhakaDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getSafeReceiptLogoUrl(url?: string | null): string {
  if (!url) return "/brand/logo-navy.svg";
  const trimmed = url.trim();
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return parsed.toString();
  } catch {
    // Fall back to static brand kit logo
  }
  return "/brand/logo-navy.svg";
}

export function ReceiptActions({
  receipt,
  receiptToken,
  orderNumber,
}: {
  receipt?: OrderReceiptDto | null;
  receiptToken?: string | null;
  orderNumber?: string;
  publicSettings?: PublicSettingsDto;
}) {
  const [verifying, setVerifying] = React.useState(false);

  const handlePrintSavePdf = async () => {
    setVerifying(true);
    try {
      let verifiedReceipt = receipt ?? null;
      if (orderNumber && receiptToken) {
        verifiedReceipt = await shopProxyFetch<OrderReceiptDto>(
          `/orders/receipt?order=${encodeURIComponent(orderNumber)}&receipt=${encodeURIComponent(receiptToken)}`,
        );
      }
      if (!verifiedReceipt) {
        throw new Error(
          "Signed receipt link is required to print or save this receipt.",
        );
      }

      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          window.print();
        }, 120);
      });
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not prepare printable receipt.";
      toast.error(msg);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="no-print space-y-2">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          type="button"
          disabled={verifying}
          onClick={() => void handlePrintSavePdf()}
          className="min-h-11 rounded-xl border-[1.5px] border-black bg-black px-5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-white hover:text-black"
        >
          {verifying ? (
            <Loader2 className="size-4 animate-spin" strokeWidth={2} />
          ) : (
            <Printer className="size-4" strokeWidth={1.9} />
          )}
          <span>{verifying ? "Preparing..." : "Print / Save PDF"}</span>
        </Button>
      </div>
      <p className="rounded-lg border border-black/10 bg-[#cde3fe]/30 px-3 py-2 text-[11px] font-medium text-neutral-700">
        In the Print dialog choose <strong>Save as PDF</strong>, set{" "}
        <strong>Margins: None</strong>, turn <strong>Headers &amp; footers</strong>{" "}
        OFF, and <strong>Background graphics</strong> ON for full colors.
      </p>
    </div>
  );
}

function ReceiptItemThumb({
  src,
  alt,
}: {
  src?: string | null;
  alt: string;
}) {
  const [failed, setFailed] = React.useState(false);
  const usable = Boolean(src) && !failed;

  return (
    <div className="flex h-[42px] w-[34px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-[#DCE8F6] bg-[#F2F7FD]">
      {usable ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src ?? undefined}
          alt={alt}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover object-top"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="font-brand text-[11px] font-bold text-[#1E3A5F]">
          HF
        </span>
      )}
    </div>
  );
}

function OrderJourney({
  status,
}: {
  status: OrderReceiptDto["status"];
}) {
  const view = STATUS_VIEW[status] ?? STATUS_VIEW.pending;
  const lastIndex = JOURNEY_STEPS.length - 1;

  if (view.halted) {
    return (
      <div className="mt-3 flex items-center gap-2 rounded-[5px] border border-rose-200 bg-rose-50 px-3 py-2 text-[8.5pt] font-semibold leading-snug text-rose-800">
        <span className="size-1.5 shrink-0 rounded-full bg-rose-600" />
        <span>
          This order is marked as{" "}
          <strong className="font-extrabold">{view.label}</strong>. Please
          contact customer care for the next steps.
        </span>
      </div>
    );
  }

  const allDone = view.step >= lastIndex;
  const progressPct = allDone
    ? 100
    : Math.max(0, (view.step / lastIndex) * 100);

  return (
    <div className="relative mt-2.5">
      <div className="absolute top-[7px] right-[12.5%] left-[12.5%] h-[2px] bg-[#D3E2F4]" />
      <div
        className="absolute top-[7px] left-[12.5%] h-[2px] bg-[#0B1F3A]"
        style={{
          width: `calc((100% - 25%) * ${progressPct / 100})`,
        }}
      />
      <ol className="relative grid grid-cols-4">
        {JOURNEY_STEPS.map((label, index) => {
          const done = allDone || index < view.step;
          const current = !allDone && index === view.step;
          return (
            <li key={label} className="flex flex-col items-center text-center">
              <span
                className={cn(
                  "flex size-4 items-center justify-center rounded-full border-2",
                  done
                    ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
                    : current
                      ? "border-[#0B1F3A] bg-white"
                      : "border-[#C5D5E8] bg-white",
                )}
              >
                {done ? (
                  <Check className="size-2.5" strokeWidth={3.5} />
                ) : current ? (
                  <span className="size-1.5 rounded-full bg-[#0B1F3A]" />
                ) : null}
              </span>
              <span
                className={cn(
                  "mt-1.5 text-[7.5pt] leading-tight",
                  done || current
                    ? "font-extrabold text-[#0B1F3A]"
                    : "font-semibold text-[#8FA6BF]",
                )}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function OrderReceiptPrintSheet({
  receipt,
  publicSettings,
}: {
  receipt: OrderReceiptDto;
  publicSettings: PublicSettingsDto;
}) {
  const [qrUrl, setQrUrl] = React.useState<string>("");
  const origin = getStorefrontOrigin();
  const trackUrl = `${origin}/track-order?order=${encodeURIComponent(receipt.orderNumber)}`;

  React.useEffect(() => {
    let active = true;
    QRCode.toDataURL(trackUrl, {
      width: 240,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#0B1F3A", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [trackUrl]);

  const brandName =
    publicSettings.brand?.siteName ||
    publicSettings.shopContact.brandName ||
    "HeFly";
  const tagline =
    publicSettings.brand?.siteTagline?.trim() ||
    "Everyday Menswear Built Right.";
  const contact = publicSettings.shopContact;
  const trackingCode = receipt.courierTrackingCode || receipt.trackingCode;
  const courierLabel = receipt.courierName || receipt.courierProvider;
  const logoSrc = getSafeReceiptLogoUrl(publicSettings.brand?.headerLogoUrl);
  const totalPieces = receipt.items.reduce((sum, item) => sum + item.qty, 0);
  const zoneLabel =
    receipt.deliveryZone === "inside_dhaka"
      ? "Inside Dhaka"
      : "Outside Dhaka";
  const etaLabel =
    receipt.deliveryZone === "inside_dhaka"
      ? "24–48 hours"
      : "3–5 business days";
  const statusView = STATUS_VIEW[receipt.status] ?? STATUS_VIEW.pending;
  const paymentStatus: PaymentStatus = receipt.paymentStatus;
  const isPaid = paymentStatus === "paid";
  const isRefunded = paymentStatus === "refunded";
  const isPendingVerification = paymentStatus === "pending_verification";

  const paymentBadgeClass =
    isPaid
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : isRefunded
        ? "border-slate-200 bg-slate-100 text-slate-700"
        : "border-amber-200 bg-amber-50 text-amber-800";
  const paymentBadgeLabel = PAYMENT_STATUS_LABELS[paymentStatus];

  const settlementLabel = isPaid
    ? "Amount Paid"
    : isRefunded
      ? "Amount Refunded"
      : isPendingVerification
        ? "Payment Under Verification"
        : receipt.paymentMethod === "cod"
          ? "Payable on Delivery"
          : "Amount Due";

  const siteHost = origin.replace(/^https?:\/\//, "");

  return (
    <section
      aria-label="Printable executive order receipt"
      className="receipt-sheet hidden print:block bg-[#cde3fe] p-[6mm] text-[#0B1F3A]"
    >
      <div className="relative mx-auto flex min-h-[284mm] w-[198mm] flex-col overflow-hidden rounded-[6px] bg-white">
        {/* Masthead */}
        <header className="relative bg-[#0B1F3A] px-6 pt-5 pb-5 text-white">
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0">
              <div className="inline-flex items-center rounded-[5px] bg-white px-2.5 py-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoSrc}
                  alt={brandName}
                  className="h-[18px] w-auto object-contain"
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith("/brand/logo-navy.svg")) {
                      e.currentTarget.src = "/brand/logo-navy.svg";
                    }
                  }}
                />
              </div>
              <p className="mt-2.5 font-brand text-[15px] leading-tight text-white">
                {tagline}
              </p>
              <p className="mt-2 text-[8pt] font-medium text-[#B9D4F2]">
                {contact.hotline}
                <span className="px-1.5 text-[#5A85B5]">·</span>
                {contact.email}
                <span className="px-1.5 text-[#5A85B5]">·</span>
                {siteHost}
              </p>
              {contact.address && (
                <p className="mt-0.5 max-w-[92mm] text-[7.5pt] leading-snug text-[#9CBDE4]">
                  {contact.address}
                </p>
              )}
            </div>

            <div className="shrink-0 text-right">
              <p className="text-[7.5pt] font-bold uppercase tracking-[0.28em] text-[#9CC4F5]">
                Official Receipt
              </p>
              <p className="mt-1 font-brand text-[30px] leading-none text-white tabular-nums">
                {receipt.orderNumber}
              </p>
              <p className="mt-1.5 text-[8pt] font-medium text-[#B9D4F2]">
                {formatDhakaDateTime(receipt.createdAt)} (Asia/Dhaka)
              </p>
              <p
                className={cn(
                  "mt-2 inline-block rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[7.5pt] font-extrabold uppercase tracking-wider",
                  statusView.halted ? "text-rose-200" : "text-white",
                )}
              >
                {statusView.label}
              </p>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[#CDE3FE]" />
        </header>

        {/* Shipment progress */}
        <div className="border-b border-[#D6E4F5] bg-[#F4F9FF] px-6 py-3.5">
          <p className="text-[7pt] font-extrabold uppercase tracking-[0.2em] text-[#5B7CA3]">
            Shipment Progress
          </p>
          <OrderJourney status={receipt.status} />
        </div>

        {/* Deliver to / Payment & courier */}
        <div className="exec-avoid-break grid grid-cols-2 border-b border-[#D6E4F5] text-[8.5pt]">
          <div className="border-r border-[#D6E4F5] px-6 py-4">
            <p className="text-[7pt] font-extrabold uppercase tracking-[0.2em] text-[#5B7CA3]">
              Deliver To
            </p>
            <p className="mt-1.5 text-[11pt] font-extrabold leading-tight text-[#0B1F3A]">
              {receipt.shippingName}
            </p>
            <p className="mt-0.5 font-bold text-[#1E3A5F] tabular-nums">
              {receipt.maskedPhone}
            </p>
            <p className="mt-1.5 max-w-[82mm] leading-relaxed text-[#33475E]">
              {receipt.shippingAddress}
            </p>
            <p className="mt-1.5 text-[8pt] text-[#5B7CA3]">
              Delivery Zone:{" "}
              <strong className="font-bold text-[#0B1F3A]">{zoneLabel}</strong>
            </p>
          </div>

          <div className="px-6 py-4">
            <p className="text-[7pt] font-extrabold uppercase tracking-[0.2em] text-[#5B7CA3]">
              Payment &amp; Courier
            </p>
            <dl className="mt-1.5 space-y-1.5">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#5B7CA3]">Payment Method</dt>
                <dd className="text-right font-bold text-[#0B1F3A]">
                  {paymentMethodLabel(receipt.paymentMethod)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#5B7CA3]">Payment Status</dt>
                <dd className="text-right">
                  <span
                    className={cn(
                      "inline-block rounded-[4px] border px-2 py-0.5 text-[7.5pt] font-extrabold uppercase tracking-wide",
                      paymentBadgeClass,
                    )}
                  >
                    {paymentBadgeLabel}
                  </span>
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#5B7CA3]">Courier</dt>
                <dd className="max-w-[46mm] text-right font-bold text-[#0B1F3A]">
                  {courierLabel || "To be assigned"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-[#5B7CA3]">Tracking Code</dt>
                <dd className="text-right font-bold text-[#0B1F3A] tabular-nums">
                  {trackingCode || "—"}
                </dd>
              </div>
              {!statusView.halted && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[#5B7CA3]">Est. Delivery</dt>
                  <dd className="text-right font-bold text-[#0B1F3A]">
                    {etaLabel}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Itemized table */}
        <div className="px-6 pt-4">
          <div className="flex items-end justify-between gap-4">
            <p className="text-[7pt] font-extrabold uppercase tracking-[0.2em] text-[#5B7CA3]">
              Items Ordered
            </p>
            <p className="text-[7.5pt] font-semibold text-[#5B7CA3]">
              {totalPieces} pcs across {receipt.items.length} item
              {receipt.items.length === 1 ? "" : "s"}
            </p>
          </div>

          <table className="exec-table mt-2 text-left text-[8.5pt]">
            <colgroup>
              <col style={{ width: "55%" }} />
              <col style={{ width: "9%" }} />
              <col style={{ width: "18%" }} />
              <col style={{ width: "18%" }} />
            </colgroup>
            <thead>
              <tr className="border-y-[1.5px] border-[#0B1F3A]/15 bg-[#EAF3FF] text-[7pt] font-extrabold uppercase tracking-[0.14em] text-[#1E3A5F]">
                <th className="px-2 py-2">Item</th>
                <th className="px-2 py-2 text-center">Qty</th>
                <th className="px-2 py-2 text-right">Unit Price</th>
                <th className="px-2 py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {receipt.items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-[#E2ECF8] align-top"
                >
                  <td className="px-2 py-2">
                    <div className="flex items-start gap-2.5">
                      <ReceiptItemThumb
                        src={item.imageUrlSnapshot}
                        alt={item.nameSnapshot}
                      />
                      <div className="min-w-0">
                        <p className="text-[9pt] leading-snug font-bold text-[#0B1F3A]">
                          {item.nameSnapshot}
                        </p>
                        <p className="mt-0.5 text-[7.5pt] font-medium leading-snug text-[#5B7CA3]">
                          Size {item.size} · {item.colour}
                          {item.sku ? ` · SKU ${item.sku}` : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-2.5 text-center font-bold text-[#0B1F3A] tabular-nums">
                    {item.qty}
                  </td>
                  <td className="px-2 py-2.5 text-right text-[#33475E] tabular-nums">
                    {formatBdtPaisa(item.unitPrice)}
                  </td>
                  <td className="px-2 py-2.5 text-right font-extrabold text-[#0B1F3A] tabular-nums">
                    {formatBdtPaisa(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* QR + Totals */}
        <div className="exec-avoid-break flex items-start justify-between gap-4 px-6 pt-4">
          <div className="flex w-[84mm] items-center gap-3 rounded-[6px] border border-[#D6E4F5] bg-[#F5F9FF] p-3">
            {qrUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={qrUrl}
                alt={`QR code to track ${receipt.orderNumber}`}
                className="size-[18mm] shrink-0 rounded-[4px] border border-[#D6E4F5] bg-white p-1"
              />
            ) : (
              <div className="size-[18mm] shrink-0 rounded-[4px] border border-[#D6E4F5] bg-white" />
            )}
            <div className="min-w-0 space-y-0.5">
              <p className="text-[8.5pt] font-extrabold text-[#0B1F3A]">
                Track this order live
              </p>
              <p className="text-[7.5pt] leading-snug text-[#5B7CA3]">
                Scan the QR code or open the link below to follow delivery
                updates.
              </p>
              <p className="pt-0.5 text-[6.5pt] leading-snug font-semibold break-all text-[#1E3A5F]">
                {trackUrl}
              </p>
            </div>
          </div>

          <div className="w-[70mm] shrink-0 overflow-hidden rounded-[6px] border border-[#D6E4F5] text-[8.5pt] tabular-nums">
            <div className="space-y-1.5 px-3.5 py-3">
              <div className="flex justify-between text-[#33475E]">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#0B1F3A]">
                  {formatBdtPaisa(receipt.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#33475E]">
                <span>Delivery ({zoneLabel})</span>
                <span className="font-semibold text-[#0B1F3A]">
                  {receipt.deliveryCharge === 0
                    ? "Free"
                    : formatBdtPaisa(receipt.deliveryCharge)}
                </span>
              </div>
              {receipt.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-semibold">
                    -{formatBdtPaisa(receipt.discountTotal)}
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between bg-[#0B1F3A] px-3.5 py-2.5 text-white">
              <span className="text-[7.5pt] font-extrabold uppercase tracking-[0.16em] text-[#B9D4F2]">
                Grand Total
              </span>
              <span className="text-[15pt] leading-none font-black tabular-nums">
                {formatBdtPaisa(receipt.grandTotal)}
              </span>
            </div>
            <div className="flex justify-between px-3.5 py-2">
              <span className="text-[#5B7CA3]">{settlementLabel}</span>
              <span
                className={cn(
                  "font-bold tabular-nums",
                  isPaid
                    ? "text-emerald-700"
                    : isRefunded
                      ? "text-slate-600"
                      : "text-amber-700",
                )}
              >
                {formatBdtPaisa(receipt.grandTotal)}
              </span>
            </div>
          </div>
        </div>

        {/* Policy & thanks */}
        <div className="exec-avoid-break mt-auto px-6 pt-4">
          <div className="flex items-end justify-between gap-6 border-t border-[#D6E4F5] pt-3">
            <div className="max-w-[112mm] space-y-1 text-[7.5pt] leading-relaxed text-[#5B7CA3]">
              <p className="text-[7pt] font-extrabold uppercase tracking-[0.2em] text-[#1E3A5F]">
                Exchange &amp; Care
              </p>
              <p>
                Unused items with original tags and packaging may be exchanged
                within 7 days of delivery. This is a computer-generated receipt
                and does not require a physical signature.
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-brand text-[16px] leading-tight text-[#0B1F3A]">
                Thank you for shopping with {brandName}
              </p>
              <p className="mt-1 text-[7.5pt] font-medium text-[#5B7CA3]">
                Customer Care · {contact.hotline}
              </p>
            </div>
          </div>
        </div>

        {/* Space for the repeating running footer */}
        <div aria-hidden="true" className="h-[14mm] shrink-0" />
      </div>

      {/* Running footer: repeats on every printed page */}
      <footer className="exec-running-footer fixed right-[6mm] bottom-[5mm] left-[6mm] flex h-[9mm] items-center justify-between border-t border-[#D6E4F5] bg-white px-6 text-[7pt] font-semibold text-[#5B7CA3]">
        <span className="truncate">
          {brandName} · {siteHost} · {contact.hotline}
        </span>
        <span className="shrink-0 tabular-nums">
          Order {receipt.orderNumber} · Official Receipt
        </span>
      </footer>
    </section>
  );
}
