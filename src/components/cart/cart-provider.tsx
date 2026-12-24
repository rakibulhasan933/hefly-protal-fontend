"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  formatBdtPaisa,
  type PublicSettingsDto,
} from "@/lib/contracts";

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
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);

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
      openCart: () => setIsCartOpen(true),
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
      addItem,
      updateQty,
      removeItem,
      clearCart,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}

      <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
        <SheetContent side="right" className="w-full p-0 sm:max-w-md">
          <SheetHeader className="border-b border-black/15 bg-[#cde3fe]/60 px-5 py-4">
            <SheetTitle className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-black">
              <ShoppingBag className="size-4" strokeWidth={1.9} />
              Your Cart ({totalItems})
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto bg-white px-5 py-4">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
                <ShoppingBag
                  className="size-10 text-neutral-400"
                  strokeWidth={1.5}
                />
                <p className="text-sm font-bold text-black">
                  Your cart is empty.
                </p>
                <p className="text-xs text-neutral-600">
                  Browse our latest pieces and pay Cash on Delivery.
                </p>
                <Link
                  href="/shop"
                  onClick={() => setIsCartOpen(false)}
                  className="mt-2 inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-black bg-black px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
                >
                  Shop Collection
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-black/10">
                {items.map((item) => (
                  <li key={item.variantId} className="flex gap-3 py-4">
                    <Link
                      href={`/product/${item.productSlug}`}
                      onClick={() => setIsCartOpen(false)}
                      className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50"
                    >
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          sizes="80px"
                          className="object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-neutral-500">
                          Hefly
                        </div>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/product/${item.productSlug}`}
                            onClick={() => setIsCartOpen(false)}
                            className="block truncate text-sm font-bold text-black hover:underline"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-0.5 text-xs text-neutral-600">
                            Size {item.size} · {item.colour}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          aria-label={`Remove ${item.productName}`}
                          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-rose-50 hover:text-destructive"
                        >
                          <Trash2 className="size-4" strokeWidth={1.9} />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-black/20">
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.variantId, item.qty - 1)
                            }
                            aria-label="Decrease quantity"
                            className="inline-flex size-9 items-center justify-center hover:bg-neutral-100"
                          >
                            <Minus className="size-3.5" strokeWidth={2} />
                          </button>
                          <span className="w-8 text-center text-xs font-bold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.variantId, item.qty + 1)
                            }
                            disabled={item.qty >= item.stockQty}
                            aria-label="Increase quantity"
                            className="inline-flex size-9 items-center justify-center hover:bg-neutral-100 disabled:opacity-40"
                          >
                            <Plus className="size-3.5" strokeWidth={2} />
                          </button>
                        </div>

                        <span className="text-sm font-black text-black tabular-nums">
                          {formatBdtPaisa(item.unitPrice * item.qty)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {items.length > 0 && (
            <SheetFooter className="gap-3 border-t border-black/15 bg-[#cde3fe]/45 px-5 py-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-neutral-700">Subtotal</span>
                <span className="text-base font-black text-black tabular-nums">
                  {formatBdtPaisa(subtotalPaisa)}
                </span>
              </div>
              <p className="text-xs text-neutral-700">
                Delivery:{" "}
                {formatBdtPaisa(publicSettings.deliveryCharges.insideDhakaPaisa)}{" "}
                Inside Dhaka ·{" "}
                {formatBdtPaisa(
                  publicSettings.deliveryCharges.outsideDhakaPaisa,
                )}{" "}
                Outside Dhaka.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsCartOpen(false)}
                  render={<Link href="/cart" />}
                >
                  View Cart
                </Button>
                <Button
                  onClick={() => setIsCartOpen(false)}
                  render={<Link href="/checkout" />}
                >
                  Checkout
                </Button>
              </div>
            </SheetFooter>
          )}
        </SheetContent>
      </Sheet>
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
