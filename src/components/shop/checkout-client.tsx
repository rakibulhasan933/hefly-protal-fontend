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
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

type FieldErrors = Partial<
  Record<
    | "recipientName"
    | "phone"
    | "email"
    | "addressLine"
    | "area"
    | "district"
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

  const [recipientName, setRecipientName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [addressLine, setAddressLine] = React.useState("");
  const [area, setArea] = React.useState("");
  const [district, setDistrict] = React.useState("Dhaka");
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
      // Non-fatal; user can still retry if network recovers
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
    const hasPhone = isValidBdPhone(cleanPhone);
    const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!hasPhone && !hasEmail) return;

    const timer = globalThis.setTimeout(() => {
      const guestToken = getOrCreateGuestCartId();
      void shopProxyFetch("/cart/capture-lead", {
        method: "POST",
        body: JSON.stringify({
          guestToken: guestToken || undefined,
          name: recipientName.trim() || undefined,
          email: hasEmail ? email.trim().toLowerCase() : undefined,
          phone: hasPhone ? cleanPhone : undefined,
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
  }, [items, phone, email, recipientName]);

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
  const grandTotal = Math.max(0, subtotalPaisa + deliveryCharge - discountTotal);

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
        "Enter a valid 11-digit Bangladesh mobile number (e.g. 01712345678).";
    }

    if (
      email.trim().length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      errors.email = "Enter a valid email address or leave this blank.";
    }

    if (addressLine.trim().length < 5) {
      errors.addressLine = "Enter your house, road, and full street address.";
    }

    if (area.trim().length < 2) {
      errors.area = "Enter your area or thana.";
    }

    if (district.trim().length < 2) {
      errors.district = "Enter your district.";
    }

    if (paymentMethod === "bkash_manual" && bkashTxnId.trim().length < 4) {
      errors.bkashTxnId = "Enter your bKash Transaction ID.";
    }

    if (turnstileActive && !turnstileToken) {
      errors.turnstile = "Complete the security check before placing your order.";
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

      const order = await shopProxyFetch<OrderConfirmationDto>("/orders", {
        method: "POST",
        headers: {
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          phone: cleanPhone,
          email: email.trim() || undefined,
          addressLine: addressLine.trim(),
          area: area.trim(),
          district: district.trim() || "Dhaka",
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

      // Reset single-use Turnstile & checkout token on failed attempts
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
      <div className="border border-border bg-white px-6 py-16 text-center">
        <h2 className="text-xl font-black uppercase">Nothing to checkout</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Add an item to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-flex min-h-11 items-center justify-center bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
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

      {/* Left form fields */}
      <div className="lg:col-span-7 space-y-6">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border border-destructive bg-white p-4 text-sm font-medium text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
            <span>{formError}</span>
          </div>
        )}

        <section className="border border-border bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider">
              1. Delivery Details
            </h2>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              No Account Required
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
              <Label htmlFor="co-phone">Mobile Number *</Label>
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
            <Label htmlFor="co-email">Email (Optional, for updates)</Label>
            <Input
              id="co-email"
              type="email"
              aria-invalid={Boolean(fieldErrors.email)}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError("email");
              }}
              placeholder="name@example.com"
              className={cn(
                "mt-1.5",
                fieldErrors.email && "border-destructive",
              )}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs font-medium text-destructive">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="co-address">Full Address *</Label>
            <Input
              id="co-address"
              required
              aria-invalid={Boolean(fieldErrors.addressLine)}
              value={addressLine}
              onChange={(e) => {
                setAddressLine(e.target.value);
                clearFieldError("addressLine");
              }}
              placeholder="House, Road, Block / Holding No."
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="co-area">Area / Thana *</Label>
              <Input
                id="co-area"
                required
                aria-invalid={Boolean(fieldErrors.area)}
                value={area}
                onChange={(e) => {
                  setArea(e.target.value);
                  clearFieldError("area");
                }}
                placeholder="e.g. Dhanmondi"
                className={cn(
                  "mt-1.5",
                  fieldErrors.area && "border-destructive",
                )}
              />
              {fieldErrors.area && (
                <p className="mt-1 text-xs font-medium text-destructive">
                  {fieldErrors.area}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="co-district">District *</Label>
              <Input
                id="co-district"
                required
                aria-invalid={Boolean(fieldErrors.district)}
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  clearFieldError("district");
                }}
                placeholder="Dhaka"
                className={cn(
                  "mt-1.5",
                  fieldErrors.district && "border-destructive",
                )}
              />
              {fieldErrors.district && (
                <p className="mt-1 text-xs font-medium text-destructive">
                  {fieldErrors.district}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Delivery Zone */}
        <section className="border border-border bg-white p-5 sm:p-6 space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider border-b border-border pb-3">
            2. Delivery Zone
          </h2>

          <RadioGroup
            value={deliveryZone}
            onValueChange={(val) =>
              setDeliveryZone(
                val === "outside_dhaka" ? "outside_dhaka" : "inside_dhaka",
              )
            }
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <label
              htmlFor="zone-inside"
              className={cn(
                "flex min-h-14 cursor-pointer items-center justify-between border p-3.5 transition-colors",
                deliveryZone === "inside_dhaka"
                  ? "border-primary bg-background/60"
                  : "border-border bg-white",
              )}
            >
              <div className="flex items-center gap-3">
                <RadioGroupItem id="zone-inside" value="inside_dhaka" />
                <div>
                  <p className="text-xs font-extrabold uppercase">
                    Inside Dhaka
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    24–48 hours
                  </p>
                </div>
              </div>
              <span className="text-sm font-bold tabular-nums">
                {formatBdtPaisa(
                  publicSettings.deliveryCharges.insideDhakaPaisa,
                )}
              </span>
            </label>

            <label
              htmlFor="zone-outside"
              className={cn(
                "flex min-h-14 cursor-pointer items-center justify-between border p-3.5 transition-colors",
                deliveryZone === "outside_dhaka"
                  ? "border-primary bg-background/60"
                  : "border-border bg-white",
              )}
            >
              <div className="flex items-center gap-3">
                <RadioGroupItem id="zone-outside" value="outside_dhaka" />
                <div>
                  <p className="text-xs font-extrabold uppercase">
                    Outside Dhaka
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    3–5 days nationwide
                  </p>
                </div>
              </div>
              <span className="text-sm font-bold tabular-nums">
                {formatBdtPaisa(
                  publicSettings.deliveryCharges.outsideDhakaPaisa,
                )}
              </span>
            </label>
          </RadioGroup>
        </section>

        {/* Payment Method */}
        <section className="border border-border bg-white p-5 sm:p-6 space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider border-b border-border pb-3">
            3. Payment Method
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
                  "flex min-h-14 cursor-pointer items-center gap-3 border p-3.5 transition-colors",
                  paymentMethod === "cod"
                    ? "border-primary bg-background/60"
                    : "border-border bg-white",
                )}
              >
                <RadioGroupItem id="pay-cod" value="cod" />
                <div>
                  <p className="text-xs font-extrabold uppercase">
                    Cash on Delivery (COD)
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Pay in cash when your parcel arrives.
                  </p>
                </div>
              </label>
            )}

            {publicSettings.paymentMethods.bkashManualEnabled && (
              <label
                htmlFor="pay-bkash"
                className={cn(
                  "flex min-h-14 cursor-pointer items-center gap-3 border p-3.5 transition-colors",
                  paymentMethod === "bkash_manual"
                    ? "border-primary bg-background/60"
                    : "border-border bg-white",
                )}
              >
                <RadioGroupItem id="pay-bkash" value="bkash_manual" />
                <div>
                  <p className="text-xs font-extrabold uppercase">
                    bKash Manual Payment
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Send Money and enter your Transaction ID below.
                  </p>
                </div>
              </label>
            )}
          </RadioGroup>

          {paymentMethod === "bkash_manual" && (
            <div className="border border-border bg-background/50 p-4 space-y-3">
              {publicSettings.paymentMethods.bkashNumber && (
                <p className="text-xs font-bold">
                  bKash Number:{" "}
                  <span className="tabular-nums underline">
                    {publicSettings.paymentMethods.bkashNumber}
                  </span>
                </p>
              )}
              <p className="text-xs text-muted-foreground">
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
      <aside className="lg:col-span-5 border border-border bg-white p-5 sm:p-6 space-y-5 lg:sticky lg:top-24">
        <h2 className="text-sm font-extrabold uppercase tracking-wider border-b border-border pb-3">
          Order Summary ({items.reduce((s, i) => s + i.qty, 0)})
        </h2>

        <ul className="divide-y divide-border max-h-64 overflow-y-auto">
          {items.map((item) => (
            <li key={item.variantId} className="flex items-center gap-3 py-3">
              <div className="relative h-14 w-12 shrink-0 border border-border bg-background overflow-hidden">
                <ShopImage
                  src={item.imageUrl}
                  alt={item.productName}
                  fill
                  sizes="48px"
                  className="object-cover object-top"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold">{item.productName}</p>
                <p className="text-[11px] text-muted-foreground">
                  {item.size} · {item.colour} × {item.qty}
                </p>
              </div>
              <span className="text-xs font-bold tabular-nums">
                {formatBdtPaisa(item.unitPrice * item.qty)}
              </span>
            </li>
          ))}
        </ul>

        {/* Coupon box */}
        <div className="border-t border-border pt-4">
          {appliedCoupon ? (
            <div className="flex items-center justify-between border border-border bg-background/60 px-3 py-2 text-xs">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="size-4 text-success" strokeWidth={2} />
                <span>Coupon {appliedCoupon.code} applied</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAppliedCoupon(null);
                  setCouponInput("");
                }}
                aria-label="Remove coupon"
                className="inline-flex size-8 items-center justify-center hover:bg-muted"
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
        <div className="space-y-2 border-t border-border pt-4 text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-semibold">
              {formatBdtPaisa(subtotalPaisa)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Delivery</span>
            <span className="font-semibold">
              {deliveryCharge === 0 ? "Free" : formatBdtPaisa(deliveryCharge)}
            </span>
          </div>
          {discountTotal > 0 && (
            <div className="flex justify-between text-success">
              <span>Discount</span>
              <span className="font-semibold">
                -{formatBdtPaisa(discountTotal)}
              </span>
            </div>
          )}
          <div className="flex justify-between border-t border-border pt-3 text-base font-black">
            <span>Total</span>
            <span>{formatBdtPaisa(grandTotal)}</span>
          </div>
        </div>

        {turnstileActive && (
          <div className="border-t border-border pt-3 space-y-1.5">
            <TurnstileWidget
              ref={turnstileRef}
              enabled={turnstileActive}
              onToken={(tok) => {
                setTurnstileToken(tok);
                clearFieldError("turnstile");
              }}
              onError={() => {
                toast.error("Security check failed to load. Please refresh or retry.");
              }}
            />
            {fieldErrors.turnstile && (
              <p className="text-xs font-medium text-destructive">
                {fieldErrors.turnstile}
              </p>
            )}
          </div>
        )}

        <Button type="submit" disabled={submitting} size="lg" className="w-full">
          {submitting && (
            <Loader2 className="size-4 animate-spin" strokeWidth={2} />
          )}
          <span>{submitting ? "Placing Order..." : "Confirm Order"}</span>
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground text-center">
          <ShieldCheck className="size-3.5 shrink-0" strokeWidth={1.9} />
          <span>
            Our team calls to confirm Cash on Delivery orders before dispatch.
          </span>
        </p>
      </aside>
    </form>
  );
}
