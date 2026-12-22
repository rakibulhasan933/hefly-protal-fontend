"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { useCart } from "@/components/cart/cart-provider";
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
  BD_PHONE_REGEX,
  formatBdtPaisa,
  type CouponEvaluationDto,
  type CustomerAddressDto,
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

export function CheckoutClient({
  publicSettings,
}: {
  publicSettings: PublicSettingsDto;
}) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { items, subtotalPaisa, clearCart } = useCart();

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/checkout");
    }
  }, [authLoading, user, router]);

  const [formToken, setFormToken] = React.useState<string>("");
  const [honeypot, setHoneypot] = React.useState<string>("");
  const [savedAddresses, setSavedAddresses] = React.useState<
    CustomerAddressDto[]
  >([]);
  const [selectedAddressId, setSelectedAddressId] = React.useState<string>("");

  const [recipientName, setRecipientName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [addressLine, setAddressLine] = React.useState("");
  const [area, setArea] = React.useState("");
  const [district, setDistrict] = React.useState("Dhaka");
  const [deliveryZone, setDeliveryZone] =
    React.useState<DeliveryZone>("inside_dhaka");
  const prefilledUserRef = React.useRef<string | null>(null);

  const defaultMethod = publicSettings.paymentMethods.codEnabled
    ? "cod"
    : "bkash_manual";
  const [paymentMethod, setPaymentMethod] = React.useState<"cod" | "bkash_manual">(
    defaultMethod,
  );
  const [bkashTxnId, setBkashTxnId] = React.useState("");

  const [couponInput, setCouponInput] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] =
    React.useState<CouponEvaluationDto | null>(null);
  const [couponLoading, setCouponLoading] = React.useState(false);

  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const checkoutTrackedRef = React.useRef(false);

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
    const cleanPhone = phone.replace(/\s+/g, "");
    const hasPhone = BD_PHONE_REGEX.test(cleanPhone);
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

  React.useEffect(() => {
    let active = true;
    shopProxyFetch<{ formToken: string }>("/auth/form-token")
      .then((res) => {
        if (active && res.formToken) {
          setFormToken(res.formToken);
        }
      })
      .catch(() => {
        // Non-fatal; backend handles absent/expired form token if disabled or user retries
      });
    return () => {
      active = false;
    };
  }, []);

  const applySavedAddress = React.useCallback((addr: CustomerAddressDto) => {
    setSelectedAddressId(addr.id);
    setRecipientName(addr.recipientName);
    setPhone(addr.phone);
    setAddressLine(addr.addressLine);
    setArea(addr.area);
    setDistrict(addr.district);
    setDeliveryZone(addr.zone);
  }, []);

  React.useEffect(() => {
    if (!user?.id || prefilledUserRef.current === user.id) return;
    prefilledUserRef.current = user.id;
    let active = true;

    shopProxyFetch<CustomerAddressDto[]>("/account/addresses")
      .then((list) => {
        if (!active) return;
        const addrs = Array.isArray(list) ? list : [];
        setSavedAddresses(addrs);
        const def = addrs.find((a) => a.isDefault) ?? addrs[0];
        if (def) {
          setSelectedAddressId(def.id);
          setRecipientName((prev) => prev || def.recipientName);
          setPhone((prev) => prev || def.phone);
          setEmail((prev) => prev || user.email);
          setAddressLine((prev) => prev || def.addressLine);
          setArea((prev) => prev || def.area);
          setDistrict((prev) => (prev === "Dhaka" ? def.district : prev));
          setDeliveryZone(def.zone);
        } else {
          setRecipientName((prev) => prev || user.name);
          setPhone((prev) => prev || user.phone || "");
          setEmail((prev) => prev || user.email);
        }
      })
      .catch(() => {
        if (!active) return;
        setRecipientName((prev) => prev || user.name);
        setPhone((prev) => prev || user.phone || "");
        setEmail((prev) => prev || user.email);
      });

    return () => {
      active = false;
    };
  }, [user]);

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

    if (authLoading || !user) {
    return (
      <div className="mx-auto flex max-w-md items-center justify-center border border-border bg-white px-6 py-16 text-sm font-semibold text-muted-foreground gap-2">
        <Loader2 className="size-4 animate-spin" strokeWidth={2} />
        <span>
          {authLoading ? "Checking your session..." : "Redirecting to sign in..."}
        </span>
      </div>
    );
  }

  if (items.length === 0) {
      setFormError("Your cart is empty.");
      return;
    }

    if (recipientName.trim().length < 2) {
      setFormError("Please enter your full name.");
      return;
    }

    const cleanPhone = phone.replace(/[^\d+]/g, "");
    if (!BD_PHONE_REGEX.test(cleanPhone)) {
      setFormError(
        "Enter a valid Bangladesh mobile number (e.g. 01712345678).",
      );
      return;
    }

    if (addressLine.trim().length < 4 || area.trim().length < 2) {
      setFormError("Please enter your full delivery address and area.");
      return;
    }

    if (paymentMethod === "bkash_manual" && bkashTxnId.trim().length < 4) {
      setFormError("Please enter your bKash Transaction ID.");
      return;
    }

    setSubmitting(true);
    try {
      const idempotencyKey = createIdempotencyKey();

      const order = await shopProxyFetch<OrderConfirmationDto>("/orders", {
        method: "POST",
        headers: {
          "Idempotency-Key": idempotencyKey,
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
          website: honeypot,
          formToken: formToken || undefined,
        }),
      });

      try {
        window.sessionStorage.setItem(
          "hefly_last_order",
          JSON.stringify(order),
        );
      } catch {
        // Non-fatal
      }

      clearCart();
      toast.success(`Order ${order.orderNumber} placed!`);
      router.push(
        `/order-success?order=${encodeURIComponent(order.orderNumber)}`,
      );
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Could not place order. Please try again.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="mx-auto flex max-w-md items-center justify-center border border-border bg-white px-6 py-16 text-sm font-semibold text-muted-foreground gap-2">
        <Loader2 className="size-4 animate-spin" strokeWidth={2} />
        <span>
          {authLoading ? "Checking your session..." : "Redirecting to sign in..."}
        </span>
      </div>
    );
  }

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
      className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
    >
      {/* Hidden anti-bot honeypot field (§13) */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="hp-website">Website</label>
        <input
          id="hp-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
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
          <h2 className="text-sm font-extrabold uppercase tracking-wider border-b border-border pb-3">
            1. Delivery Details
          </h2>

          {savedAddresses.length > 0 && (
            <div className="space-y-2 border border-border bg-background/40 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Saved Addresses
              </p>
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className={cn(
                      "min-h-9 border px-3 text-xs font-bold uppercase transition-colors",
                      selectedAddressId === addr.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-white hover:bg-muted",
                    )}
                  >
                    {addr.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="co-name">Full Name *</Label>
              <Input
                id="co-name"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g. Tariq Rahman"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="co-phone">Mobile Number *</Label>
              <Input
                id="co-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="mt-1.5"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="co-email">Email (Optional, for order link)</Label>
            <Input
              id="co-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="co-address">Full Address *</Label>
            <Input
              id="co-address"
              required
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder="House, Road, Block / Holding No."
              className="mt-1.5"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="co-area">Area / Thana *</Label>
              <Input
                id="co-area"
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. Dhanmondi"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="co-district">District *</Label>
              <Input
                id="co-district"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Dhaka"
                className="mt-1.5"
              />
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
            onValueChange={(val) =>
              setPaymentMethod(val === "bkash_manual" ? "bkash_manual" : "cod")
            }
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
                  value={bkashTxnId}
                  onChange={(e) => setBkashTxnId(e.target.value)}
                  placeholder="e.g. 9K7A2B1C3D"
                  className="mt-1.5 uppercase"
                />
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
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                ) : null}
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
                <CheckCircle2
                  className="size-4 text-success"
                  strokeWidth={2}
                />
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

        <Button type="submit" disabled={submitting} size="lg" className="w-full">
          {submitting && (
            <Loader2 className="size-4 animate-spin" strokeWidth={2} />
          )}
          <span>{submitting ? "Placing Order..." : "Confirm Order"}</span>
        </Button>

        <p className="text-[11px] text-muted-foreground text-center">
          Our team may call to confirm Cash on Delivery orders before dispatch.
        </p>
      </aside>
    </form>
  );
}
