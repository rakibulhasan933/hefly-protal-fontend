"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Heart,
  LayoutDashboard,
  Loader2,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Truck,
  User,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useCart } from "@/components/cart/cart-provider";
import { AddressesSection } from "@/components/account/addresses-section";
import { AuthCard } from "@/components/account/auth-card";
import { OrdersSection } from "@/components/account/orders-section";
import { ProfileSection } from "@/components/account/profile-section";
import { ProductCard } from "@/components/shop/product-card";
import { ShopApiError, shopProxyFetch } from "@/lib/api";
import type {
  CustomerAddressDto,
  CustomerOrdersResponseDto,
  CustomerOrderSummaryDto,
  PublicSettingsDto,
  ReturnRequestDto,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

type DashboardTab = "overview" | "orders" | "wishlist" | "addresses" | "profile";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "HF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function AccountDashboardInner({
  publicSettings,
  initialTab = "overview",
  ordersBasePath = "/account",
}: {
  publicSettings: PublicSettingsDto;
  initialTab?: DashboardTab;
  ordersBasePath?: string;
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const pageParam = Math.max(1, Number.parseInt(sp.get("page") || "1", 10) || 1);

  const { user, loading } = useAuth();
  const { wishlist } = useCart();

  const [tab, setTab] = React.useState<DashboardTab>(initialTab);
  const [orders, setOrders] = React.useState<CustomerOrderSummaryDto[]>([]);
  const [ordersMeta, setOrdersMeta] = React.useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [addresses, setAddresses] = React.useState<CustomerAddressDto[]>([]);
  const [returns, setReturns] = React.useState<ReturnRequestDto[]>([]);
  const [dataLoading, setDataLoading] = React.useState(false);
  const [dataError, setDataError] = React.useState<string | null>(null);

  const userId = user?.id ?? null;

  const fetchDashboard = React.useCallback(async () => {
    return Promise.all([
      shopProxyFetch<CustomerOrdersResponseDto>(
        `/account/orders?page=${pageParam}&limit=10`,
      ),
      shopProxyFetch<CustomerAddressDto[]>("/account/addresses"),
      shopProxyFetch<ReturnRequestDto[]>("/account/returns"),
    ]);
  }, [pageParam]);

  const loadDashboard = React.useCallback(async () => {
    if (!userId) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const [ordersRes, addrRes, retRes] = await fetchDashboard();
      setOrders(ordersRes.items ?? []);
      if (ordersRes.meta) setOrdersMeta(ordersRes.meta);
      setAddresses(Array.isArray(addrRes) ? addrRes : []);
      setReturns(Array.isArray(retRes) ? retRes : []);
    } catch (err) {
      setDataError(
        err instanceof ShopApiError
          ? err.message
          : "Could not load your account details right now.",
      );
    } finally {
      setDataLoading(false);
    }
  }, [userId, fetchDashboard]);

  React.useEffect(() => {
    if (!userId) return;
    let active = true;
    fetchDashboard()
      .then(([ordersRes, addrRes, retRes]) => {
        if (!active) return;
        setOrders(ordersRes.items ?? []);
        if (ordersRes.meta) setOrdersMeta(ordersRes.meta);
        setAddresses(Array.isArray(addrRes) ? addrRes : []);
        setReturns(Array.isArray(retRes) ? retRes : []);
        setDataError(null);
      })
      .catch((err) => {
        if (!active) return;
        setDataError(
          err instanceof ShopApiError
            ? err.message
            : "Could not load your account details right now.",
        );
      })
      .finally(() => {
        if (active) setDataLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId, fetchDashboard]);

  const handleOrdersPageChange = (targetPage: number) => {
    const qs = new URLSearchParams(sp.toString());
    if (targetPage > 1) qs.set("page", String(targetPage));
    else qs.delete("page");
    const s = qs.toString();
    router.push(s ? `${ordersBasePath}?${s}` : ordersBasePath);
  };

  if (loading) {
    return (
      <div className="mx-auto flex max-w-4xl items-center justify-center px-4 py-20 text-sm font-semibold text-muted-foreground gap-2">
        <Loader2 className="size-4 animate-spin" strokeWidth={2} />
        <span>Loading your account...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[1320px] px-3 py-8 sm:px-5 sm:py-12">
        <AuthCard />
      </div>
    );
  }

  const firstName = user.name.trim().split(/\s+/)[0] || user.name;
  const defaultAddr =
    addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;

  const navItems: Array<{
    key: DashboardTab;
    label: string;
    shortLabel: string;
    icon: typeof LayoutDashboard;
  }> = [
    {
      key: "overview",
      label: "Overview",
      shortLabel: "Overview",
      icon: LayoutDashboard,
    },
    {
      key: "orders",
      label: "My Orders",
      shortLabel: "Orders",
      icon: Package,
    },
    {
      key: "wishlist",
      label: "Wishlist",
      shortLabel: "Wishlist",
      icon: Heart,
    },
    {
      key: "addresses",
      label: "Addresses",
      shortLabel: "Addresses",
      icon: MapPin,
    },
    {
      key: "profile",
      label: "Profile",
      shortLabel: "Profile",
      icon: User,
    },
  ];

  return (
    <div className="mx-auto max-w-[1320px] px-3 py-6 sm:px-5 sm:py-8 space-y-5">
      {/* Black app-style profile header (V15 design) */}
      <div className="border border-primary bg-primary p-5 sm:p-6 text-primary-foreground">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <span className="inline-flex size-14 shrink-0 items-center justify-center bg-white text-lg font-black text-foreground">
              {getInitials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">
                Welcome, {firstName}
              </p>
              <h1 className="truncate text-xl font-black tracking-tight sm:text-2xl">
                {user.name}
              </h1>
              <p className="truncate text-xs text-white/75">
                {user.email}
                {user.phone ? ` · ${user.phone}` : ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-white/20 pt-3 sm:border-t-0 sm:pt-0 text-center tabular-nums">
            <div className="px-2">
              <b className="block text-lg font-black">{orders.length}</b>
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                Orders
              </span>
            </div>
            <div className="border-x border-white/20 px-2">
              <b className="block text-lg font-black">{wishlist.length}</b>
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                Wishlist
              </span>
            </div>
            <div className="px-2">
              <b className="block text-lg font-black">{addresses.length}</b>
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                Addresses
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky tab bar */}
      <nav
        aria-label="Account sections"
        className="sticky top-16 z-20 grid grid-cols-5 border border-border bg-white lg:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 border-r border-border last:border-r-0 px-1 text-[10px] font-bold uppercase tracking-tight transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-muted",
              )}
            >
              <Icon className="size-4" strokeWidth={1.9} />
              <span className="truncate max-w-full">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Desktop layout: left sidebar + main panel */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <aside className="hidden lg:block lg:w-60 shrink-0 border border-border bg-white">
          <nav aria-label="Account navigation" className="divide-y divide-border">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={cn(
                    "flex min-h-12 w-full items-center gap-3 px-4 text-xs font-extrabold uppercase tracking-wider transition-colors text-left",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-white text-foreground hover:bg-muted",
                  )}
                >
                  <Icon className="size-4 shrink-0" strokeWidth={1.9} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="flex-1 min-w-0">
          {dataError && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border border-destructive/40 bg-white px-4 py-3 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold text-destructive">
                <AlertCircle className="size-4 shrink-0" strokeWidth={1.9} />
                {dataError}
              </span>
              <button
                type="button"
                onClick={() => void loadDashboard()}
                className="inline-flex min-h-9 items-center gap-1.5 border border-border bg-white px-3 font-bold uppercase hover:bg-muted"
              >
                <RefreshCw className="size-3.5" strokeWidth={1.9} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {dataLoading && tab !== "profile" && (
            <div className="mb-4 flex items-center gap-2 border border-border bg-white px-4 py-3 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin" strokeWidth={2} />
              <span>Syncing account data...</span>
            </div>
          )}

          {tab === "overview" && (
            <div className="space-y-6">
              {/* Quick navigation tiles */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <button
                  type="button"
                  onClick={() => setTab("orders")}
                  className="flex min-h-20 flex-col justify-between border border-border bg-white p-3.5 text-left hover:bg-muted"
                >
                  <Package className="size-5" strokeWidth={1.9} />
                  <span className="text-xs font-extrabold uppercase">
                    My Orders
                  </span>
                </button>
                <Link
                  href="/track"
                  className="flex min-h-20 flex-col justify-between border border-border bg-white p-3.5 text-left hover:bg-muted"
                >
                  <Truck className="size-5" strokeWidth={1.9} />
                  <span className="text-xs font-extrabold uppercase">
                    Track Order
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setTab("wishlist")}
                  className="flex min-h-20 flex-col justify-between border border-border bg-white p-3.5 text-left hover:bg-muted"
                >
                  <Heart className="size-5" strokeWidth={1.9} />
                  <span className="text-xs font-extrabold uppercase">
                    Wishlist ({wishlist.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("addresses")}
                  className="flex min-h-20 flex-col justify-between border border-border bg-white p-3.5 text-left hover:bg-muted"
                >
                  <MapPin className="size-5" strokeWidth={1.9} />
                  <span className="text-xs font-extrabold uppercase">
                    Addresses
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("profile")}
                  className="col-span-2 sm:col-span-1 flex min-h-20 flex-col justify-between border border-border bg-white p-3.5 text-left hover:bg-muted"
                >
                  <User className="size-5" strokeWidth={1.9} />
                  <span className="text-xs font-extrabold uppercase">
                    Profile
                  </span>
                </button>
              </div>

              <OrdersSection
                orders={orders}
                returns={returns}
                onReturnCreated={(ret) => setReturns((prev) => [ret, ...prev])}
                compact
                onViewAll={() => setTab("orders")}
              />

              {/* Default Address preview */}
              <div className="border border-border bg-white p-4 sm:p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider">
                    Default Delivery Address
                  </h3>
                  <button
                    type="button"
                    onClick={() => setTab("addresses")}
                    className="text-xs font-bold uppercase underline underline-offset-4"
                  >
                    Manage
                  </button>
                </div>
                {defaultAddr ? (
                  <p className="text-sm text-muted-foreground">
                    <strong className="text-foreground">
                      {defaultAddr.label}
                    </strong>{" "}
                    · {defaultAddr.recipientName} ({defaultAddr.phone}) —{" "}
                    {defaultAddr.addressLine}, {defaultAddr.area},{" "}
                    {defaultAddr.district}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No saved address yet. Add one for faster checkout.
                  </p>
                )}
              </div>

              {/* Support row */}
              <div className="border border-border bg-white p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="font-bold uppercase tracking-wider">
                  Need order help?
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {publicSettings.shopContact.hotline && (
                    <a
                      href={`tel:${publicSettings.shopContact.hotline.replace(/[^\d+]/g, "")}`}
                      className="inline-flex min-h-10 items-center gap-1.5 border border-border px-3 font-bold hover:bg-muted"
                    >
                      <Phone className="size-3.5" strokeWidth={1.9} />
                      <span>{publicSettings.shopContact.hotline}</span>
                    </a>
                  )}
                  <Link
                    href="/returns-policy"
                    className="inline-flex min-h-10 items-center border border-border px-3 font-bold uppercase hover:bg-muted"
                  >
                    Exchange Policy
                  </Link>
                </div>
              </div>
            </div>
          )}

          {tab === "orders" && (
            <OrdersSection
              orders={orders}
              meta={ordersMeta}
              onPageChange={handleOrdersPageChange}
              returns={returns}
              onReturnCreated={(ret) => setReturns((prev) => [ret, ...prev])}
            />
          )}

          {tab === "wishlist" && (
            <div className="space-y-4">
              <div className="border-b border-border pb-3">
                <h2 className="text-base font-black uppercase tracking-tight">
                  Wishlist ({wishlist.length})
                </h2>
              </div>
              {wishlist.length === 0 ? (
                <div className="border border-border bg-white px-5 py-10 text-center space-y-3">
                  <Heart
                    className="mx-auto size-9 text-muted-foreground"
                    strokeWidth={1.6}
                  />
                  <p className="text-sm font-bold uppercase">
                    Wishlist is empty
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Save pieces you like and find them here across sessions.
                  </p>
                  <Link
                    href="/shop"
                    className="inline-flex min-h-11 items-center justify-center bg-primary px-5 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                  >
                    Browse Shop
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
                  {wishlist.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "addresses" && (
            <AddressesSection
              addresses={addresses}
              defaultName={user.name}
              defaultPhone={user.phone || ""}
              onAddressesChange={setAddresses}
            />
          )}

          {tab === "profile" && <ProfileSection profile={user} />}
        </div>
      </div>
    </div>
  );
}

export function AccountPageClient({
  publicSettings,
  initialTab = "overview",
  ordersBasePath = "/account",
}: {
  publicSettings: PublicSettingsDto;
  initialTab?: DashboardTab;
  ordersBasePath?: string;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto flex max-w-4xl items-center justify-center px-4 py-20 text-sm font-semibold text-muted-foreground gap-2">
          <Loader2 className="size-4 animate-spin" strokeWidth={2} />
          <span>Loading your account...</span>
        </div>
      }
    >
      <AccountDashboardInner
        publicSettings={publicSettings}
        initialTab={initialTab}
        ordersBasePath={ordersBasePath}
      />
    </React.Suspense>
  );
}
