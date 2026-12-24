"use client";

import * as React from "react";
import { Loader2, Printer } from "lucide-react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { shopProxyFetch, ShopApiError } from "@/lib/api";
import {
  formatBdtPaisa,
  type OrderReceiptDto,
  type PublicSettingsDto,
} from "@/lib/contracts";
import { getStorefrontOrigin } from "@/lib/pdf-receipt";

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
      <p className="rounded-lg border border-black/10 bg-[#cde3fe]/30 px-3 py-1.5 text-[11px] font-medium text-neutral-700">
        Tip: In Print dialog choose &ldquo;Save as PDF&rdquo;, set Margins:
        None, turn Headers &amp; footers OFF, and Background graphics ON for
        full colors.
      </p>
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
      width: 160,
      margin: 1,
      errorCorrectionLevel: "M",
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
  const contact = publicSettings.shopContact;
  const trackingCode = receipt.courierTrackingCode || receipt.trackingCode;
  const logoSrc = getSafeReceiptLogoUrl(publicSettings.brand?.headerLogoUrl);
  const totalPieces = receipt.items.reduce((sum, item) => sum + item.qty, 0);
  const zoneLabel =
    receipt.deliveryZone === "inside_dhaka"
      ? "Inside Dhaka"
      : "Outside Dhaka";
  const isPaid = receipt.paymentStatus === "paid";

  return (
    <section
      aria-label="Printable executive order receipt"
      className="hidden print:block bg-[#cde3fe] text-slate-900 p-[8mm]"
    >
      <div className="overflow-hidden rounded-xl border border-[#1E3A5F]/20 bg-white shadow-[0_10px_30px_-12px_rgba(15,23,42,0.35)]">
        {/* Executive Navy 5pt Top Bar & Ice-Blue Accent Rule */}
        <div className="h-[5pt] w-full bg-[#1E3A5F]" />
        <div className="flex items-start justify-between gap-4 border-b-[3px] border-[#CDE3FE] bg-white px-6 py-4">
          <div className="space-y-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              alt={brandName}
              className="h-7 w-auto object-contain"
              onError={(e) => {
                if (!e.currentTarget.src.endsWith("/brand/logo-navy.svg")) {
                  e.currentTarget.src = "/brand/logo-navy.svg";
                }
              }}
            />
            <p className="text-[10.5px] font-medium text-slate-600">
              {contact.hotline} · {contact.email} ·{" "}
              {origin.replace(/^https?:\/\//, "")}
            </p>
            {contact.address && (
              <p className="text-[10px] text-slate-500">{contact.address}</p>
            )}
          </div>

          <div className="text-right">
            <p className="text-sm font-black uppercase tracking-tight text-[#1E3A5F]">
              ORDER RECEIPT / INVOICE
            </p>
            <span className="mt-1 inline-block rounded-md border border-[#1E3A5F]/20 bg-[#E8F1FD] px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-[#1E3A5F]">
              {zoneLabel}
            </span>
            <p className="mt-1 text-lg font-black tracking-tight text-[#1E3A5F] tabular-nums">
              {receipt.orderNumber}
            </p>
            <p className="text-[10px] text-slate-500">
              {formatDhakaDateTime(receipt.createdAt)} (Asia/Dhaka)
            </p>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {/* 4 Color-Tinted KPI Summary Cards */}
          <div className="exec-avoid-break grid grid-cols-4 gap-3">
            <div className="rounded-lg border border-slate-200 border-t-[3px] border-t-[#1E3A5F] bg-[#F0F7FF] p-2.5">
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Delivery Zone
              </p>
              <p className="mt-1 text-xs font-extrabold text-[#1E3A5F]">
                {zoneLabel}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 border-t-[3px] border-t-slate-600 bg-slate-50 p-2.5">
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Total Items
              </p>
              <p className="mt-1 text-xs font-extrabold text-slate-900 tabular-nums">
                {totalPieces} pcs ({receipt.items.length} line
                {receipt.items.length === 1 ? "" : "s"})
              </p>
            </div>
            <div
              className={
                isPaid
                  ? "rounded-lg border border-emerald-200 border-t-[3px] border-t-emerald-600 bg-emerald-50/70 p-2.5"
                  : "rounded-lg border border-amber-200 border-t-[3px] border-t-amber-600 bg-amber-50/70 p-2.5"
              }
            >
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Payment Status
              </p>
              <p
                className={
                  isPaid
                    ? "mt-1 text-xs font-extrabold text-emerald-800"
                    : "mt-1 text-xs font-extrabold text-amber-800"
                }
              >
                {isPaid
                  ? "PAID"
                  : receipt.paymentMethod === "cod"
                    ? "CASH ON DELIVERY"
                    : "PENDING VERIFY"}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 border-t-[3px] border-t-[#1E3A5F] bg-[#E8F1FD] p-2.5">
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                {isPaid ? "Total Paid" : "Amount Due"}
              </p>
              <p className="mt-1 text-sm font-black text-[#1E3A5F] tabular-nums">
                {formatBdtPaisa(receipt.grandTotal)}
              </p>
            </div>
          </div>

          {/* Customer & Dispatch Details */}
          <div className="exec-avoid-break grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-[9pt]">
            <div className="space-y-1">
              <p className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#1E3A5F]">
                Bill &amp; Deliver To
              </p>
              <p className="text-sm font-bold text-slate-900">
                {receipt.shippingName}
              </p>
              <p className="font-semibold text-slate-700 tabular-nums">
                {receipt.maskedPhone}
              </p>
              <p className="leading-relaxed text-slate-600">
                {receipt.shippingAddress}
              </p>
              <p className="font-bold text-slate-800">Zone: {zoneLabel}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#1E3A5F]">
                Payment &amp; Courier
              </p>
              <p>
                <strong className="text-slate-800">Method:</strong>{" "}
                {receipt.paymentMethod === "bkash_manual"
                  ? "bKash Manual"
                  : "Cash on Delivery"}
              </p>
              <p>
                <strong className="text-slate-800">Status:</strong>{" "}
                {isPaid
                  ? `Paid (${formatBdtPaisa(receipt.grandTotal)})`
                  : receipt.paymentMethod === "cod"
                    ? `Cash on Delivery — Due ${formatBdtPaisa(receipt.grandTotal)}`
                    : "Pending Verification"}
              </p>
              {(receipt.courierName || receipt.courierProvider) && (
                <p>
                  <strong className="text-slate-800">Courier:</strong>{" "}
                  {receipt.courierName || receipt.courierProvider}
                  {trackingCode ? ` · Tracking: ${trackingCode}` : ""}
                </p>
              )}
              {!receipt.courierName &&
                !receipt.courierProvider &&
                trackingCode && (
                  <p>
                    <strong className="text-slate-800">Tracking:</strong>{" "}
                    {trackingCode}
                  </p>
                )}
            </div>
          </div>

          {/* Fixed-Layout Itemized Table (Single final Totals row inside tbody) */}
          <table className="exec-table text-left text-[8.5pt]">
            <colgroup>
              <col style={{ width: "33%" }} />
              <col style={{ width: "17%" }} />
              <col style={{ width: "16%" }} />
              <col style={{ width: "8%" }} />
              <col style={{ width: "13%" }} />
              <col style={{ width: "13%" }} />
            </colgroup>
            <thead>
              <tr className="bg-[#1E3A5F] text-[8.5pt] font-bold uppercase tracking-wider text-white">
                <th className="px-2 py-2">Product Name</th>
                <th className="px-2 py-2">Size / Color</th>
                <th className="px-2 py-2">SKU</th>
                <th className="px-2 py-2 text-center">Qty</th>
                <th className="px-2 py-2 text-right">Unit Price</th>
                <th className="px-2 py-2 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody>
              {receipt.items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-slate-200 odd:bg-white even:bg-[#F4F7FC]"
                >
                  <td className="px-2 py-2 font-bold text-slate-900">
                    {item.nameSnapshot}
                  </td>
                  <td className="px-2 py-2 text-slate-700">
                    {item.size} / {item.colour}
                  </td>
                  <td className="px-2 py-2 font-mono text-[8pt] text-slate-500">
                    {item.sku || "—"}
                  </td>
                  <td className="px-2 py-2 text-center font-semibold tabular-nums">
                    {item.qty}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">
                    {formatBdtPaisa(item.unitPrice)}
                  </td>
                  <td className="px-2 py-2 text-right font-bold text-slate-900 tabular-nums">
                    {formatBdtPaisa(item.lineTotal)}
                  </td>
                </tr>
              ))}
              <tr className="border-t-2 border-[#2563EB] bg-[#E8F1FD] font-extrabold text-[#1E3A5F]">
                <td className="px-2 py-2" colSpan={3}>
                  Items Subtotal ({totalPieces} pcs)
                </td>
                <td className="px-2 py-2 text-center tabular-nums">
                  {totalPieces}
                </td>
                <td className="px-2 py-2" />
                <td className="px-2 py-2 text-right tabular-nums">
                  {formatBdtPaisa(receipt.subtotal)}
                </td>
              </tr>
            </tbody>
          </table>

          {/* QR + Totals */}
          <div className="exec-avoid-break flex items-start justify-between gap-6 pt-1">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              {qrUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={qrUrl}
                  alt={`QR code to track ${receipt.orderNumber}`}
                  className="size-20 rounded-md border border-slate-200 bg-white p-1"
                />
              )}
              <div className="max-w-xs space-y-0.5 text-[10.5px] text-slate-600">
                <p className="font-extrabold text-[#1E3A5F]">
                  Scan to Track Order Live
                </p>
                <p className="break-all text-[9.5px] text-slate-500">
                  {trackUrl}
                </p>
              </div>
            </div>

            <div className="w-64 space-y-1.5 rounded-xl border border-slate-200 bg-[#F4F7FC] p-3.5 text-[9pt] tabular-nums">
              <div className="flex justify-between text-slate-700">
                <span>Subtotal</span>
                <span className="font-semibold">
                  {formatBdtPaisa(receipt.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-700">
                <span>Delivery Fee ({zoneLabel})</span>
                <span className="font-semibold">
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
              <div className="flex justify-between rounded-lg bg-[#E8F1FD] px-2.5 py-2 text-sm font-black text-[#1E3A5F]">
                <span>Grand Total</span>
                <span>{formatBdtPaisa(receipt.grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Policy & Running Footer */}
          <div className="exec-avoid-break flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[9.5px] text-slate-600">
            <div>
              <p className="font-bold text-[#1E3A5F]">
                7 Days Exchange Policy: Unused items with original tags may be
                exchanged within 7 days of delivery.
              </p>
              <p>
                {brandName} · Hotline: {contact.hotline} · {contact.email}
              </p>
            </div>
            <span className="font-bold text-[#1E3A5F]">Page 1 of 1</span>
          </div>
        </div>
      </div>
    </section>
  );
}
