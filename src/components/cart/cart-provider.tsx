"use client";

import dynamic from "next/dynamic";
import * as React from "react";
import { toast } from "sonner";
import type { PublicSettingsDto } from "@/lib/contracts";

const LazyCartDrawer = dynamic(
  () => import("./cart-drawer").then((m) => m.CartDrawer),
  { ssr: false },
);

export interface LocalCartItem {
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  size: string;
  colour: string;
  sku: string;
  unitPrice: number;
  qty: number;
  stockQty: number;
  imageUrl: string | null;
}

interface CartContextValue {
  items: LocalCartItem[];
  totalItems: number;
  subtotalPaisa: number;
  publicSettings: PublicSettingsDto;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addItem: (item: LocalCartItem, opts?: { openDrawer?: boolean }) => void;
  updateQty: (variantId: string, qty: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
}

const CART_KEY = "hefly_cart_v1";
const STORE_EVENT = "hefly:storage-sync";

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

let cachedCartRaw: string | null = null;
let cachedCartParsed: LocalCartItem[] = [];
const EMPTY_CART: LocalCartItem[] = [];

function getCartSnapshot(): LocalCartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (raw === cachedCartRaw) return cachedCartParsed;
    cachedCartRaw = raw;
    if (!raw) {
      cachedCartParsed = EMPTY_CART;
      return cachedCartParsed;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedCartParsed = Array.isArray(parsed)
      ? (parsed as LocalCartItem[])
      : EMPTY_CART;
    return cachedCartParsed;
  } catch {
    return EMPTY_CART;
  }
}

function getCartServerSnapshot(): LocalCartItem[] {
  return EMPTY_CART;
}

function writeCartStorage(next: LocalCartItem[]) {
  const raw = JSON.stringify(next);
  cachedCartRaw = raw;
  cachedCartParsed = next;
  try {
    window.localStorage.setItem(CART_KEY, raw);
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new Event(STORE_EVENT));
}

const CartContext = React.createContext<CartContextValue | null>(null);

export function CartProvider({
  children,
  publicSettings,
}: {
  children: React.ReactNode;
  publicSettings: PublicSettingsDto;
}) {
  const items = React.useSyncExternalStore(
    subscribeStorage,
    getCartSnapshot,
    getCartServerSnapshot,
  );

  const [isCartOpen, setIsCartOpen] = React.useState(false);
  const [drawerLoaded, setDrawerLoaded] = React.useState(false);
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);

  const openCart = React.useCallback(() => {
    setDrawerLoaded(true);
    setIsCartOpen(true);
  }, []);

  const addItem = React.useCallback(
    (incoming: LocalCartItem, opts?: { openDrawer?: boolean }) => {
      const prev = getCartSnapshot();
      const existing = prev.find((i) => i.variantId === incoming.variantId);
      const next = existing
        ? prev.map((i) =>
            i.variantId === incoming.variantId
              ? {
                  ...incoming,
                  qty: Math.min(
                    Math.max(1, existing.qty + incoming.qty),
                    Math.max(1, incoming.stockQty),
                  ),
                }
              : i,
          )
        : [
            ...prev,
            {
              ...incoming,
              qty: Math.min(
                Math.max(1, incoming.qty),
                Math.max(1, incoming.stockQty),
              ),
            },
          ];
      writeCartStorage(next);
      toast.success(`Added ${incoming.productName} to cart`);
      if (opts?.openDrawer !== false) {
        setDrawerLoaded(true);
        setIsCartOpen(true);
      }
    },
    [],
  );

  const updateQty = React.useCallback((variantId: string, qty: number) => {
    const prev = getCartSnapshot();
    const target = prev.find((i) => i.variantId === variantId);
    const clamped = target
      ? Math.min(Math.max(0, qty), Math.max(1, target.stockQty))
      : 0;
    const next = prev
      .map((item) => {
        if (item.variantId !== variantId) return item;
        return clamped <= 0 ? null : { ...item, qty: clamped };
      })
      .filter((x): x is LocalCartItem => x !== null);
    writeCartStorage(next);
  }, []);

  const removeItem = React.useCallback((variantId: string) => {
    const prev = getCartSnapshot();
    writeCartStorage(prev.filter((item) => item.variantId !== variantId));
    toast.success("Removed from cart");
  }, []);

  const clearCart = React.useCallback(() => {
    writeCartStorage([]);
  }, []);

  const totalItems = React.useMemo(
    () => items.reduce((acc, i) => acc + i.qty, 0),
    [items],
  );

  const subtotalPaisa = React.useMemo(
    () => items.reduce((acc, i) => acc + i.unitPrice * i.qty, 0),
    [items],
  );

  const value = React.useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotalPaisa,
      publicSettings,
      isCartOpen,
      isSearchOpen,
      openCart,
      closeCart: () => setIsCartOpen(false),
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      addItem,
      updateQty,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalItems,
      subtotalPaisa,
      publicSettings,
      isCartOpen,
      isSearchOpen,
      openCart,
      addItem,
      updateQty,
      removeItem,
      clearCart,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {drawerLoaded && (
        <LazyCartDrawer
          open={isCartOpen}
          onOpenChange={setIsCartOpen}
          items={items}
          totalItems={totalItems}
          subtotalPaisa={subtotalPaisa}
          publicSettings={publicSettings}
          updateQty={updateQty}
          removeItem={removeItem}
        />
      )}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = React.useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
