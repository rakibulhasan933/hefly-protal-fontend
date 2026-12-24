"use client";

/**
 * Shared helper for canonical storefront origin used inside printable QR tracking URLs.
 * Customer receipt PDFs use native browser HTML/CSS executive print templates
 * (`OrderReceiptPrintSheet`) with full Bangla, Taka (`৳`), and exact color fidelity.
 */
export function getStorefrontOrigin(): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, "");
  }
  return "https://hefly.shop";
}
