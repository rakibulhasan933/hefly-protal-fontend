"use client";

import type { MarketingBrowserEventDto } from "@/lib/contracts";

const GUEST_CART_ID_KEY = "hefly_guest_cart_v1";

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

function writeCookie(name: string, value: string, days = 90): void {
  if (typeof document === "undefined") return;
  const maxAge = days * 86400;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function ensureMetaCookies(): { fbp?: string; fbc?: string } {
  if (typeof window === "undefined") return {};

  let fbp = readCookie("_fbp");
  if (!fbp) {
    const ts = Math.floor(Date.now() / 1000);
    const rand = Math.floor(100000000 + Math.random() * 899999999);
    fbp = `fb.1.${ts}.${rand}`;
    writeCookie("_fbp", fbp, 90);
  }

  let fbc = readCookie("_fbc");
  try {
    const url = new URL(window.location.href);
    const fbclid = url.searchParams.get("fbclid")?.trim();
    if (fbclid) {
      const ts = Math.floor(Date.now() / 1000);
      fbc = `fb.1.${ts}.${fbclid.slice(0, 200)}`;
      writeCookie("_fbc", fbc, 90);
    }
  } catch {
    // Ignore URL errors
  }

  return { fbp, fbc };
}

export function getMetaCookies(): { fbp?: string; fbc?: string } {
  return {
    fbp: readCookie("_fbp"),
    fbc: readCookie("_fbc"),
  };
}

export function getOrCreateGuestCartId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(GUEST_CART_ID_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `g-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(GUEST_CART_ID_KEY, generated);
    return generated;
  } catch {
    return "";
  }
}

export function generateTrackingEventId(prefix = "evt"): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

type TrackingWindow = Window & {
  dataLayer?: Array<Record<string, unknown>>;
  fbq?: (...args: unknown[]) => void;
  gtag?: (...args: unknown[]) => void;
};

export function trackShopFunnelEvent(params: {
  eventName: "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase";
  eventId: string;
  valuePaisa?: number;
  contentIds?: string[];
  contentName?: string;
  numItems?: number;
  items?: Array<{
    item_id: string;
    item_name: string;
    price: number;
    quantity: number;
  }>;
  sendServerCapi?: boolean;
}) {
  if (typeof window === "undefined") return;
  const win = window as TrackingWindow;
  const valueTaka =
    params.valuePaisa !== undefined ? Math.round(params.valuePaisa / 100) : undefined;

  // 1. GTM DataLayer (always push structured GA4 + Meta dedup event_id)
  win.dataLayer = win.dataLayer || [];
  const ga4NameMap = {
    ViewContent: "view_item",
    AddToCart: "add_to_cart",
    InitiateCheckout: "begin_checkout",
    Purchase: "purchase",
  } as const;

  win.dataLayer.push({
    event: ga4NameMap[params.eventName],
    meta_event: params.eventName,
    event_id: params.eventId,
    ecommerce: {
      currency: "BDT",
      ...(valueTaka !== undefined ? { value: valueTaka } : {}),
      ...(params.eventName === "Purchase" ? { transaction_id: params.eventId } : {}),
      ...(params.items ? { items: params.items } : {}),
    },
  });

  // 2. Direct Meta Pixel (only loaded when GTM is absent)
  if (typeof win.fbq === "function") {
    win.fbq(
      "track",
      params.eventName,
      {
        currency: "BDT",
        ...(valueTaka !== undefined ? { value: valueTaka } : {}),
        ...(params.contentIds ? { content_ids: params.contentIds, content_type: "product" } : {}),
        ...(params.contentName ? { content_name: params.contentName } : {}),
        ...(params.numItems !== undefined ? { num_items: params.numItems } : {}),
      },
      { eventID: params.eventId },
    );
  }

  // 3. Direct GA4 gtag (only loaded when GTM is absent)
  if (typeof win.gtag === "function") {
    win.gtag("event", ga4NameMap[params.eventName], {
      currency: "BDT",
      ...(valueTaka !== undefined ? { value: valueTaka } : {}),
      ...(params.eventName === "Purchase" ? { transaction_id: params.eventId } : {}),
      ...(params.items ? { items: params.items } : {}),
    });
  }

  // 4. Server CAPI bridge for browser funnel events (Purchase fires directly on checkout backend)
  if (
    params.sendServerCapi !== false &&
    params.eventName !== "Purchase"
  ) {
    const { fbp, fbc } = getMetaCookies();
    const payload: MarketingBrowserEventDto = {
      eventName: params.eventName,
      eventId: params.eventId,
      eventSourceUrl: window.location.href.slice(0, 500),
      fbp,
      fbc,
      currency: "BDT",
      valuePaisa: params.valuePaisa,
      contentIds: params.contentIds,
      contentName: params.contentName,
      numItems: params.numItems,
    };

    void fetch("/api/shop/marketing/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => null);
  }
}
