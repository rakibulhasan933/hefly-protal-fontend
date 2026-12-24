"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { ShopImage } from "@/components/shop/shop-image";
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from "@/components/shop/turnstile-widget";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { ShopApiError, shopProxyFetch } from "@/lib/api";
import { readCampaignSource } from "@/lib/campaign";
import {
  generateTrackingEventId,
  getMetaCookies,
  getOrCreateGuestCartId,
  trackShopFunnelEvent,
} from "@/lib/tracking";
import {
  formatBdtPaisa,
  isValidBdPhone,
  type CouponEvaluationDto,
  type DeliveryZone,
  type OrderConfirmationDto,
  type PublicSettingsDto,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

function createIdempotencyKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

type FieldErrors = Partial<
  Record<
    | "recipientName"
    | "phone"
    | "addressLine"
    | "deliveryZone"
    | "bkashTxnId"
    | "turnstile",
    string
  >
>;

export function CheckoutClient({
  publicSettings,
}: {
  publicSettings: PublicSettingsDto;
}) {
  const router = useRouter();
  const { items, subtotalPaisa, clearCart } = useCart();

  const [formToken, setFormToken] = React.useState<string>("");
  const [companyWebsite, setCompanyWebsite] = React.useState<string>("");
  const [turnstileToken, setTurnstileToken] = React.useState<string>("");
  const turnstileRef = React.useRef<TurnstileWidgetHandle | null>(null);
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
  const turnstileActive = Boolean(
    publicSettings.turnstileEnabled && turnstileSiteKey,
  );

  // Strictly 4 clean customer fields
  const [recipientName, setRecipientName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [addressLine, setAddressLine] = React.useState("");
  const [deliveryZone, setDeliveryZone] =
    React.useState<DeliveryZone>("inside_dhaka");

  const defaultMethod = publicSettings.paymentMethods.codEnabled
    ? "cod"
    : "bkash_manual";
  const [paymentMethod, setPaymentMethod] = React.useState<
    "cod" | "bkash_manual"
  >(defaultMethod);
  const [bkashTxnId, setBkashTxnId] = React.useState("");

  const [couponInput, setCouponInput] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] =
    React.useState<CouponEvaluationDto | null>(null);
  const [couponLoading, setCouponLoading] = React.useState(false);

  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});

  const checkoutTrackedRef = React.useRef(false);
  const idempotencyKeyRef = React.useRef<string>(createIdempotencyKey());
  const cartSignature = React.useMemo(
    () => items.map((i) => `${i.variantId}:${i.qty}`).join("|"),
    [items],
  );

  React.useEffect(() => {
    idempotencyKeyRef.current = createIdempotencyKey();
  }, [cartSignature]);

  const refreshCheckoutToken = React.useCallback(async () => {
    try {
      const res = await shopProxyFetch<{ formToken: string }>(
        "/abuse/checkout-token",
      );
      if (res.formToken) {
        setFormToken(res.formToken);
        return res.formToken;
      }
    } catch {
      // Non-fatal
    }
    return "";
  }, []);

  React.useEffect(() => {
    let active = true;
    shopProxyFetch<{ formToken: string }>("/abuse/checkout-token")
      .then((res) => {
        if (active && res.formToken) {
          setFormToken(res.formToken);
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (items.length === 0 || checkoutTrackedRef.current) return;
    checkoutTrackedRef.current = true;
    trackShopFunnelEvent({
      eventName: "InitiateCheckout",
      eventId: generateTrackingEventId("ic"),
      valuePaisa: subtotalPaisa,
      contentIds: items.map((i) => i.productId),
      numItems: items.reduce((acc, i) => acc + i.qty, 0),
      items: items.map((i) => ({
        item_id: i.productId,
        item_name: i.productName,
        price: Math.round(i.unitPrice / 100),
        quantity: i.qty,
      })),
    });
  }, [items, subtotalPaisa]);

  // Step-1 checkout lead capture for abandoned-cart recovery
  React.useEffect(() => {
    if (items.length === 0) return;
    const cleanPhone = phone.replace(/[^\d+]/g, "");
    if (!isValidBdPhone(cleanPhone)) return;

    const timer = globalThis.setTimeout(() => {
      const guestToken = getOrCreateGuestCartId();
      void shopProxyFetch("/cart/capture-lead", {
        method: "POST",
        body: JSON.stringify({
          guestToken: guestToken || undefined,
          name: recipientName.trim() || undefined,
          phone: cleanPhone,
          marketingConsent: true,
          campaignSource: readCampaignSource(),
          items: items.map((i) => ({
            variantId: i.variantId,
            qty: i.qty,
          })),
        }),
      }).catch(() => null);
    }, 700);

    return () => globalThis.clearTimeout(timer);
  }, [items, phone, recipientName]);

  const baseDeliveryCharge =
    deliveryZone === "inside_dhaka"
      ? publicSettings.deliveryCharges.insideDhakaPaisa
      : publicSettings.deliveryCharges.outsideDhakaPaisa;

  const qualifiesFreeByThreshold = Boolean(
    publicSettings.deliveryCharges.freeDeliveryThresholdPaisa &&
      subtotalPaisa >= publicSettings.deliveryCharges.freeDeliveryThresholdPaisa,
  );

  const deliveryCharge =
    appliedCoupon?.freeDelivery || qualifiesFreeByThreshold
      ? 0
      : baseDeliveryCharge;

  const discountTotal = appliedCoupon?.discountTotalPaisa ?? 0;
  const grandTotal = Math.max(
    0,
    subtotalPaisa + deliveryCharge - discountTotal,
  );

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      toast.error("Enter a coupon code first.");
      return;
    }

    setCouponLoading(true);
    try {
      const evaluated = await shopProxyFetch<CouponEvaluationDto>(
        "/coupons/validate",
        {
          method: "POST",
          body: JSON.stringify({
            code,
            subtotalPaisa,
            deliveryZone,
            phone: phone.trim() || undefined,
          }),
        },
      );
      setAppliedCoupon(evaluated);
      toast.success(`Coupon ${evaluated.code} applied.`);
    } catch (err) {
      const msg =
        err instanceof ShopApiError ? err.message : "Could not apply coupon.";
      toast.error(msg);
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (items.length === 0) {
      const msg = "Your cart is empty.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    const errors: FieldErrors = {};
    if (recipientName.trim().length < 2) {
      errors.recipientName = "Enter your full name (at least 2 characters).";
    }

    const cleanPhone = phone.replace(/[^\d+]/g, "");
    if (!isValidBdPhone(cleanPhone)) {
      errors.phone =
        "Enter a valid Bangladesh mobile number (013–019, 11 digits e.g. 01712345678).";
    }

    if (addressLine.trim().length < 8) {
      errors.addressLine =
        "Enter your full street, house, road, and area details.";
    }

    if (deliveryZone !== "inside_dhaka" && deliveryZone !== "outside_dhaka") {
      errors.deliveryZone = "Select Inside Dhaka or Outside Dhaka.";
    }

    if (paymentMethod === "bkash_manual" && bkashTxnId.trim().length < 4) {
      errors.bkashTxnId = "Enter your bKash Transaction ID.";
    }

    if (turnstileActive && !turnstileToken) {
      errors.turnstile =
        "Complete the security check before placing your order.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstMsg =
        Object.values(errors)[0] || "Please check the highlighted fields.";
      setFormError(firstMsg);
      toast.error(firstMsg);
      return;
    }

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      const offlineMsg =
        "You appear to be offline. Reconnect and try placing your order again.";
      setFormError(offlineMsg);
      toast.error(offlineMsg);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      let activeFormToken = formToken;
      if (!activeFormToken) {
        activeFormToken = await refreshCheckoutToken();
      }

      const cityLabel =
        deliveryZone === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka";

      const order = await shopProxyFetch<OrderConfirmationDto>("/orders", {
        method: "POST",
        headers: {
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          phone: cleanPhone,
          addressLine: addressLine.trim(),
          city: cityLabel,
          deliveryZone,
          paymentMethod,
          bkashTxnId:
            paymentMethod === "bkash_manual" ? bkashTxnId.trim() : undefined,
          couponCode: appliedCoupon?.code || undefined,
          items: items.map((i) => ({
            variantId: i.variantId,
            qty: i.qty,
          })),
          campaignSource: readCampaignSource(),
          guestToken: getOrCreateGuestCartId() || undefined,
          ...getMetaCookies(),
          companyWebsite,
          formToken: activeFormToken || undefined,
          turnstileToken: turnstileToken || undefined,
        }),
      });

      clearCart();
      idempotencyKeyRef.current = createIdempotencyKey();
      toast.success(`Order ${order.orderNumber} placed!`);
      const receiptQuery = order.receiptToken
        ? `&receipt=${encodeURIComponent(order.receiptToken)}`
        : "";
      router.push(
        `/order-success?order=${encodeURIComponent(order.orderNumber)}${receiptQuery}`,
      );
    } catch (err) {
      let msg = "Could not place order. Please try again.";
      if (err instanceof ShopApiError) {
        if (err.statusCode === 429) {
          msg = "Too many attempts. Please wait a few minutes and try again.";
        } else if (err.statusCode >= 500) {
          msg =
            "Our server had a temporary hiccup. Your details are saved — please try again.";
        } else {
          msg = err.message;
        }
      }
      setFormError(msg);
      toast.error(msg);

      turnstileRef.current?.reset();
      void refreshCheckoutToken();
      if (err instanceof ShopApiError && err.statusCode === 409) {
        idempotencyKeyRef.current = createIdempotencyKey();
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-black/15 bg-white px-6 py-16 text-center shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white">
        <h2 className="text-xl font-black uppercase text-black">
          Nothing to checkout
        </h2>
        <p className="mt-2 text-sm text-neutral-600">
          Add an item to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-black bg-black px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handlePlaceOrder}
      noValidate
      className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
    >
      {/* Hidden anti-bot honeypot trap */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="hp-company-website">Company Website</label>
        <input
          id="hp-company-website"
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={companyWebsite}
          onChange={(e) => setCompanyWebsite(e.target.value)}
        />
      </div>

      {/* Left form fields — strictly 4 customer fields */}
      <div className="space-y-6 lg:col-span-7">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive bg-white p-4 text-sm font-medium text-destructive shadow-xs"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
            <span>{formError}</span>
          </div>
        )}

        <section className="space-y-4 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:p-6">
          <div className="flex items-center justify-between border-b border-black/10 pb-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-black">
              1. Delivery Details
            </h2>
            <span className="rounded-full bg-[#cde3fe]/60 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-black">
              Guest COD Checkout
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="co-name">Full Name *</Label>
              <Input
                id="co-name"
                required
                aria-invalid={Boolean(fieldErrors.recipientName)}
                value={recipientName}
                onChange={(e) => {
                  setRecipientName(e.target.value);
                  clearFieldError("recipientName");
                }}
                placeholder="e.g. Tariq Rahman"
                className={cn(
                  "mt-1.5",
                  fieldErrors.recipientName && "border-destructive",
                )}
              />
              {fieldErrors.recipientName && (
                <p className="mt-1 text-xs font-medium text-destructive">
                  {fieldErrors.recipientName}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="co-phone">Phone Number *</Label>
              <Input
                id="co-phone"
                type="tel"
                required
                aria-invalid={Boolean(fieldErrors.phone)}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  clearFieldError("phone");
                }}
                onBlur={() => {
                  const clean = phone.replace(/[^\d+]/g, "");
                  if (clean.length > 0 && !isValidBdPhone(clean)) {
                    const msg =
                      "Enter a valid Bangladesh mobile number (01[3-9]XXXXXXXX).";
                    setFieldErrors((prev) => ({ ...prev, phone: msg }));
                  }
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

          <div>
            <Label htmlFor="co-address">Full Address *</Label>
            <Textarea
              id="co-address"
              required
              rows={2}
              aria-invalid={Boolean(fieldErrors.addressLine)}
              value={addressLine}
              onChange={(e) => {
                setAddressLine(e.target.value);
                clearFieldError("addressLine");
              }}
              placeholder="House / Holding No., Road, Block, Area / Thana, District"
              className={cn(
                "mt-1.5",
                fieldErrors.addressLine && "border-destructive",
              )}
            />
            {fieldErrors.addressLine && (
              <p className="mt-1 text-xs font-medium text-destructive">
                {fieldErrors.addressLine}
              </p>
            )}
          </div>

          <div>
            <Label>Delivery Area / City *</Label>
            <RadioGroup
              value={deliveryZone}
              onValueChange={(val) => {
                setDeliveryZone(
                  val === "outside_dhaka" ? "outside_dhaka" : "inside_dhaka",
                );
                clearFieldError("deliveryZone");
              }}
              className="mt-1.5 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              <label
                htmlFor="zone-inside"
                className={cn(
                  "flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors",
                  deliveryZone === "inside_dhaka"
                    ? "border-black bg-[#cde3fe]/35 ring-1 ring-black"
                    : "border-black/15 bg-white hover:border-black",
                )}
              >
                <div className="flex items-center gap-3">
                  <RadioGroupItem id="zone-inside" value="inside_dhaka" />
                  <div>
                    <p className="text-xs font-extrabold uppercase text-black">
                      Inside Dhaka
                    </p>
                    <p className="text-[11px] text-neutral-600">
                      24–48 hours delivery
                    </p>
                  </div>
                </div>
                <strong className="text-xs font-black text-black tabular-nums">
                  {qualifiesFreeByThreshold || appliedCoupon?.freeDelivery
                    ? "Free"
                    : formatBdtPaisa(
                        publicSettings.deliveryCharges.insideDhakaPaisa,
                      )}
                </strong>
              </label>

              <label
                htmlFor="zone-outside"
                className={cn(
                  "flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors",
                  deliveryZone === "outside_dhaka"
                    ? "border-black bg-[#cde3fe]/35 ring-1 ring-black"
                    : "border-black/15 bg-white hover:border-black",
                )}
              >
                <div className="flex items-center gap-3">
                  <RadioGroupItem id="zone-outside" value="outside_dhaka" />
                  <div>
                    <p className="text-xs font-extrabold uppercase text-black">
                      Outside Dhaka
                    </p>
                    <p className="text-[11px] text-neutral-600">
                      3–5 business days
                    </p>
                  </div>
                </div>
                <strong className="text-xs font-black text-black tabular-nums">
                  {qualifiesFreeByThreshold || appliedCoupon?.freeDelivery
                    ? "Free"
                    : formatBdtPaisa(
                        publicSettings.deliveryCharges.outsideDhakaPaisa,
                      )}
                </strong>
              </label>
            </RadioGroup>
            {fieldErrors.deliveryZone && (
              <p className="mt-1 text-xs font-medium text-destructive">
                {fieldErrors.deliveryZone}
              </p>
            )}

            <div className="mt-2.5 flex items-center justify-between rounded-xl border border-black/10 bg-neutral-50 px-3.5 py-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-black">
                <Truck className="size-3.5" strokeWidth={1.9} />
                <span>
                  {deliveryZone === "inside_dhaka"
                    ? "Inside Dhaka Delivery (24–48h)"
                    : "Outside Dhaka Delivery (3–5 days)"}
                </span>
              </span>
              <strong className="text-black tabular-nums">
                {deliveryCharge === 0 ? "Free" : formatBdtPaisa(deliveryCharge)}
              </strong>
            </div>
          </div>
        </section>

        {/* Payment Method */}
        <section className="space-y-4 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:p-6">
          <h2 className="border-b border-black/10 pb-3 text-sm font-extrabold uppercase tracking-wider text-black">
            2. Payment Method
          </h2>

          <RadioGroup
            value={paymentMethod}
            onValueChange={(val) => {
              setPaymentMethod(val === "bkash_manual" ? "bkash_manual" : "cod");
              clearFieldError("bkashTxnId");
            }}
            className="space-y-3"
          >
            {publicSettings.paymentMethods.codEnabled && (
              <label
                htmlFor="pay-cod"
                className={cn(
                  "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors",
                  paymentMethod === "cod"
                    ? "border-black bg-[#cde3fe]/35 ring-1 ring-black"
                    : "border-black/15 bg-white hover:border-black",
                )}
              >
                <RadioGroupItem id="pay-cod" value="cod" />
                <div>
                  <p className="text-xs font-extrabold uppercase text-black">
                    Cash on Delivery (COD)
                  </p>
                  <p className="text-xs text-neutral-600">
                    Pay in cash when your parcel arrives.
                  </p>
                </div>
              </label>
            )}

            {publicSettings.paymentMethods.bkashManualEnabled && (
              <label
                htmlFor="pay-bkash"
                className={cn(
                  "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors",
                  paymentMethod === "bkash_manual"
                    ? "border-black bg-[#cde3fe]/35 ring-1 ring-black"
                    : "border-black/15 bg-white hover:border-black",
                )}
              >
                <RadioGroupItem id="pay-bkash" value="bkash_manual" />
                <div>
                  <p className="text-xs font-extrabold uppercase text-black">
                    bKash Manual Payment
                  </p>
                  <p className="text-xs text-neutral-600">
                    Send Money and enter your Transaction ID below.
                  </p>
                </div>
              </label>
            )}
          </RadioGroup>

          {paymentMethod === "bkash_manual" && (
            <div className="space-y-3 rounded-xl border border-black/15 bg-neutral-50 p-4">
              {publicSettings.paymentMethods.bkashNumber && (
                <p className="text-xs font-bold text-black">
                  bKash Number:{" "}
                  <span className="tabular-nums underline">
                    {publicSettings.paymentMethods.bkashNumber}
                  </span>
                </p>
              )}
              <p className="text-xs text-neutral-600">
                {publicSettings.paymentMethods.bkashInstructions}
              </p>
              <div>
                <Label htmlFor="co-bkash-txn">bKash Transaction ID *</Label>
                <Input
                  id="co-bkash-txn"
                  required={paymentMethod === "bkash_manual"}
                  aria-invalid={Boolean(fieldErrors.bkashTxnId)}
                  value={bkashTxnId}
                  onChange={(e) => {
                    setBkashTxnId(e.target.value);
                    clearFieldError("bkashTxnId");
                  }}
                  placeholder="e.g. 9K7A2B1C3D"
                  className={cn(
                    "mt-1.5 uppercase",
                    fieldErrors.bkashTxnId && "border-destructive",
                  )}
                />
                {fieldErrors.bkashTxnId && (
                  <p className="mt-1 text-xs font-medium text-destructive">
                    {fieldErrors.bkashTxnId}
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Right sticky summary */}
      <aside className="space-y-5 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
        <h2 className="border-b border-black/10 pb-3 text-sm font-extrabold uppercase tracking-wider text-black">
          Order Summary ({items.reduce((s, i) => s + i.qty, 0)})
        </h2>

        <ul className="max-h-64 divide-y divide-black/10 overflow-y-auto">
          {items.map((item) => (
            <li key={item.variantId} className="flex items-center gap-3 py-3">
              <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
                <ShopImage
                  src={item.imageUrl}
                  alt={item.productName}
                  fill
                  sizes="48px"
                  className="object-cover object-top"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-black">
                  {item.productName}
                </p>
                <p className="text-[11px] text-neutral-600">
                  {item.size} · {item.colour} × {item.qty}
                </p>
              </div>
              <span className="text-xs font-bold text-black tabular-nums">
                {formatBdtPaisa(item.unitPrice * item.qty)}
              </span>
            </li>
          ))}
        </ul>

        {/* Coupon box */}
        <div className="border-t border-black/10 pt-4">
          {appliedCoupon ? (
            <div className="flex items-center justify-between rounded-xl border border-black/15 bg-emerald-50/70 px-3 py-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-emerald-800">
                <CheckCircle2 className="size-4 text-emerald-700" strokeWidth={2} />
                <span>Coupon {appliedCoupon.code} applied</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAppliedCoupon(null);
                  setCouponInput("");
                }}
                aria-label="Remove coupon"
                className="inline-flex size-8 items-center justify-center rounded-lg hover:bg-black/5"
              >
                <X className="size-3.5" strokeWidth={2} />
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Coupon code"
                aria-label="Coupon code"
                className="uppercase"
              />
              <Button
                type="button"
                variant="outline"
                disabled={couponLoading}
                onClick={handleApplyCoupon}
                className="shrink-0"
              >
                {couponLoading ? (
                  <Loader2 className="size-4 animate-spin" strokeWidth={2} />
                ) : (
                  <Tag className="size-4" strokeWidth={1.9} />
                )}
                <span>Apply</span>
              </Button>
            </div>
          )}
        </div>

        {/* Totals */}
        <div className="space-y-2 border-t border-black/10 pt-4 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-neutral-600">Subtotal</span>
            <span className="font-semibold text-black">
              {formatBdtPaisa(subtotalPaisa)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-600">
              Delivery (
              {deliveryZone === "inside_dhaka"
                ? "Inside Dhaka"
                : "Outside Dhaka"}
              )
            </span>
            <span className="font-semibold text-black">
              {deliveryCharge === 0 ? "Free" : formatBdtPaisa(deliveryCharge)}
            </span>
          </div>
          {discountTotal > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span className="font-semibold">
                -{formatBdtPaisa(discountTotal)}
              </span>
            </div>
          )}
          <div className="flex justify-between border-t border-black/15 pt-3 text-base font-black text-black">
            <span>Total</span>
            <span>{formatBdtPaisa(grandTotal)}</span>
          </div>
        </div>

        {turnstileActive && (
          <div className="space-y-1.5 border-t border-black/10 pt-3">
            <TurnstileWidget
              ref={turnstileRef}
              enabled={turnstileActive}
              onToken={(tok) => {
                setTurnstileToken(tok);
                clearFieldError("turnstile");
              }}
              onError={() => {
                toast.error(
                  "Security check failed to load. Please refresh or retry.",
                );
              }}
            />
            {fieldErrors.turnstile && (
              <p className="text-xs font-medium text-destructive">
                {fieldErrors.turnstile}
              </p>
            )}
          </div>
        )}

        <Button
          type="submit"
          disabled={submitting}
          size="lg"
          className="w-full"
        >
          {submitting && (
            <Loader2 className="size-4 animate-spin" strokeWidth={2} />
          )}
          <span>{submitting ? "Placing Order..." : "Confirm Order"}</span>
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-neutral-600">
          <ShieldCheck className="size-3.5 shrink-0 text-black" strokeWidth={1.9} />
          <span>
            Our team calls to confirm Cash on Delivery orders before dispatch.
          </span>
        </p>
      </aside>
    </form>
  );
}
