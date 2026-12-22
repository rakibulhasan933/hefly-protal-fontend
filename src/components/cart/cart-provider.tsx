"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { shopProxyFetch } from "@/lib/api";
import {
  formatBdtPaisa,
  type CartResponseDto,
  type ProductCardDto,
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

export type WishlistItem = ProductCardDto;

interface CartContextValue {
  items: LocalCartItem[];
  wishlist: WishlistItem[];
  totalItems: number;
  subtotalPaisa: number;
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
  hydrateServerCart: (serverCart: CartResponseDto, opts?: { openDrawer?: boolean }) => void;
  toggleWishlist: (product: WishlistItem) => void;
  isWishlisted: (productId: string) => boolean;
}

const CART_KEY = "hefly_cart_v1";
const WISHLIST_KEY = "hefly_wishlist_v1";
const SYNCED_UID_KEY = "hefly_cart_synced_uid_v1";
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

let cachedWishRaw: string | null = null;
let cachedWishParsed: WishlistItem[] = [];
const EMPTY_WISH: WishlistItem[] = [];

function getWishSnapshot(): WishlistItem[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    if (raw === cachedWishRaw) return cachedWishParsed;
    cachedWishRaw = raw;
    if (!raw) {
      cachedWishParsed = EMPTY_WISH;
      return cachedWishParsed;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedWishParsed = Array.isArray(parsed)
      ? (parsed as WishlistItem[])
      : EMPTY_WISH;
    return cachedWishParsed;
  } catch {
    return EMPTY_WISH;
  }
}

function getWishServerSnapshot(): WishlistItem[] {
  return EMPTY_WISH;
}

function writeWishStorage(next: WishlistItem[]) {
  const raw = JSON.stringify(next);
  cachedWishRaw = raw;
  cachedWishParsed = next;
  try {
    window.localStorage.setItem(WISHLIST_KEY, raw);
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new Event(STORE_EVENT));
}

function mapServerCart(serverCart: CartResponseDto): LocalCartItem[] {
  return serverCart.items.map((item) => ({
    variantId: item.variantId,
    productId: item.productId,
    productName: item.productName,
    productSlug: item.productSlug,
    size: item.size,
    colour: item.colour,
    sku: item.sku,
    unitPrice: item.unitPrice,
    qty: item.qty,
    stockQty: item.stockQty,
    imageUrl: item.imageUrl,
  }));
}

const CartContext = React.createContext<CartContextValue | null>(null);

export function CartProvider({
  children,
  publicSettings,
}: {
  children: React.ReactNode;
  publicSettings: PublicSettingsDto;
}) {
  const { user, loading: authLoading } = useAuth();

  const items = React.useSyncExternalStore(
    subscribeStorage,
    getCartSnapshot,
    getCartServerSnapshot,
  );
  const wishlist = React.useSyncExternalStore(
    subscribeStorage,
    getWishSnapshot,
    getWishServerSnapshot,
  );

  const [isCartOpen, setIsCartOpen] = React.useState(false);
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const syncedUserIdRef = React.useRef<string | null>(null);

  // Merge guest cart & wishlist ONCE per login session; subsequent page loads hydrate read-only
  React.useEffect(() => {
    if (authLoading) return;
    const userId = user?.id ?? null;

    if (!userId) {
      let previouslySynced: string | null = null;
      try {
        previouslySynced = window.sessionStorage.getItem(SYNCED_UID_KEY);
      } catch {
        // Ignore storage errors
      }
      if (syncedUserIdRef.current !== null || previouslySynced !== null) {
        syncedUserIdRef.current = null;
        try {
          window.sessionStorage.removeItem(SYNCED_UID_KEY);
        } catch {
          // Ignore storage errors
        }
        writeCartStorage([]);
        writeWishStorage([]);
      }
      return;
    }

    if (syncedUserIdRef.current === userId) return;
    syncedUserIdRef.current = userId;

    let alreadyMergedSession = false;
    try {
      alreadyMergedSession =
        window.sessionStorage.getItem(SYNCED_UID_KEY) === userId;
      window.sessionStorage.setItem(SYNCED_UID_KEY, userId);
    } catch {
      // Ignore storage errors
    }

    let active = true;
    const guestCart = getCartSnapshot();
    const guestWish = getWishSnapshot();

    (async () => {
      try {
        const mergedCart =
          !alreadyMergedSession && guestCart.length > 0
            ? await shopProxyFetch<CartResponseDto>("/cart/merge", {
                method: "POST",
                body: JSON.stringify({
                  items: guestCart.map((i) => ({
                    variantId: i.variantId,
                    qty: i.qty,
                  })),
                }),
              })
            : await shopProxyFetch<CartResponseDto>("/cart");
        if (active && mergedCart?.items) {
          writeCartStorage(mapServerCart(mergedCart));
        }
      } catch {
        // Keep local cart fallback if backend sync fails
      }

      try {
        if (!alreadyMergedSession && guestWish.length > 0) {
          for (const w of guestWish) {
            await shopProxyFetch("/account/wishlist", {
              method: "POST",
              body: JSON.stringify({ productId: w.id }),
            }).catch(() => null);
          }
        }
        const serverWish = await shopProxyFetch<WishlistItem[]>(
          "/account/wishlist",
        );
        if (active && Array.isArray(serverWish)) {
          writeWishStorage(serverWish);
        }
      } catch {
        // Keep local wishlist fallback if backend sync fails
      }
    })();

    return () => {
      active = false;
    };
  }, [authLoading, user?.id]);

  const hydrateServerCart = React.useCallback(
    (serverCart: CartResponseDto, opts?: { openDrawer?: boolean }) => {
      writeCartStorage(mapServerCart(serverCart));
      if (opts?.openDrawer) {
        setIsCartOpen(true);
      }
    },
    [],
  );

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

      if (user) {
        shopProxyFetch<CartResponseDto>("/cart/items", {
          method: "POST",
          body: JSON.stringify({
            variantId: incoming.variantId,
            qty: incoming.qty,
          }),
        })
          .then((serverCart) => {
            if (serverCart?.items) writeCartStorage(mapServerCart(serverCart));
          })
          .catch(() => null);
      }
    },
    [user],
  );

  const updateQty = React.useCallback(
    (variantId: string, qty: number) => {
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

      if (user) {
        const req =
          clamped <= 0
            ? shopProxyFetch<CartResponseDto>(`/cart/items/${variantId}`, {
                method: "DELETE",
              })
            : shopProxyFetch<CartResponseDto>(`/cart/items/${variantId}`, {
                method: "PATCH",
                body: JSON.stringify({ qty: clamped }),
              });
        req
          .then((serverCart) => {
            if (serverCart?.items) writeCartStorage(mapServerCart(serverCart));
          })
          .catch(() => null);
      }
    },
    [user],
  );

  const removeItem = React.useCallback(
    (variantId: string) => {
      const prev = getCartSnapshot();
      writeCartStorage(prev.filter((item) => item.variantId !== variantId));
      toast.success("Removed from cart");

      if (user) {
        shopProxyFetch<CartResponseDto>(`/cart/items/${variantId}`, {
          method: "DELETE",
        })
          .then((serverCart) => {
            if (serverCart?.items) writeCartStorage(mapServerCart(serverCart));
          })
          .catch(() => null);
      }
    },
    [user],
  );

  const clearCart = React.useCallback(() => {
    writeCartStorage([]);
    if (user) {
      shopProxyFetch("/cart", { method: "DELETE" }).catch(() => null);
    }
  }, [user]);

  const toggleWishlist = React.useCallback(
    (product: WishlistItem) => {
      const prev = getWishSnapshot();
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        writeWishStorage(prev.filter((p) => p.id !== product.id));
        toast.success("Removed from wishlist");
        if (user) {
          shopProxyFetch<WishlistItem[]>(`/account/wishlist/${product.id}`, {
            method: "DELETE",
          })
            .then((list) => {
              if (Array.isArray(list)) writeWishStorage(list);
            })
            .catch(() => null);
        }
      } else {
        writeWishStorage([product, ...prev]);
        toast.success("Saved to wishlist");
        if (user) {
          shopProxyFetch<WishlistItem[]>("/account/wishlist", {
            method: "POST",
            body: JSON.stringify({ productId: product.id }),
          })
            .then((list) => {
              if (Array.isArray(list)) writeWishStorage(list);
            })
            .catch(() => null);
        }
      }
    },
    [user],
  );

  const isWishlisted = React.useCallback(
    (productId: string) => wishlist.some((p) => p.id === productId),
    [wishlist],
  );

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
      wishlist,
      totalItems,
      subtotalPaisa,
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
      hydrateServerCart,
      toggleWishlist,
      isWishlisted,
    }),
    [
      items,
      wishlist,
      totalItems,
      subtotalPaisa,
      isCartOpen,
      isSearchOpen,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      hydrateServerCart,
      toggleWishlist,
      isWishlisted,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}

      <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md p-0">
          <SheetHeader className="px-5 py-4 bg-background">
            <SheetTitle className="flex items-center gap-2 uppercase tracking-wider text-sm font-bold">
              <ShoppingBag className="size-4" strokeWidth={1.9} />
              Your Cart ({totalItems})
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 text-center gap-3">
                <ShoppingBag
                  className="size-10 text-muted-foreground"
                  strokeWidth={1.5}
                />
                <p className="text-sm font-semibold">Your cart is empty.</p>
                <p className="text-xs text-muted-foreground">
                  Browse our latest pieces and pay Cash on Delivery.
                </p>
                <Link
                  href="/shop"
                  onClick={() => setIsCartOpen(false)}
                  className="mt-2 inline-flex min-h-11 items-center justify-center bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                >
                  Shop Collection
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <li key={item.variantId} className="flex gap-3 py-4">
                    <Link
                      href={`/product/${item.productSlug}`}
                      onClick={() => setIsCartOpen(false)}
                      className="relative h-24 w-20 shrink-0 border border-border bg-background overflow-hidden"
                    >
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                          Hefly
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/product/${item.productSlug}`}
                            onClick={() => setIsCartOpen(false)}
                            className="block truncate text-sm font-semibold hover:underline"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Size {item.size} · {item.colour}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          aria-label={`Remove ${item.productName}`}
                          className="inline-flex size-9 shrink-0 items-center justify-center text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-4" strokeWidth={1.9} />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-border">
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.variantId, item.qty - 1)
                            }
                            aria-label="Decrease quantity"
                            className="inline-flex size-9 items-center justify-center hover:bg-muted"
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
                            className="inline-flex size-9 items-center justify-center hover:bg-muted disabled:opacity-40"
                          >
                            <Plus className="size-3.5" strokeWidth={2} />
                          </button>
                        </div>

                        <span className="text-sm font-bold tabular-nums">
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
            <SheetFooter className="bg-background px-5 py-4 gap-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-muted-foreground">
                  Subtotal
                </span>
                <span className="text-base font-extrabold tabular-nums">
                  {formatBdtPaisa(subtotalPaisa)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Delivery:{" "}
                {formatBdtPaisa(publicSettings.deliveryCharges.insideDhakaPaisa)}{" "}
                Dhaka ·{" "}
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
                  render={<Link href={user ? "/checkout" : "/login?next=/checkout"} />}
                >
                  {user ? "Checkout" : "Sign In & Checkout"}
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
