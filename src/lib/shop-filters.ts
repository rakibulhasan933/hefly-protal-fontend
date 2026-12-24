import { sanitizeShopSort } from "@/lib/api";
import type { ShopSortOption } from "@/lib/contracts";

export const SHOP_PAGE_SIZE = 20;

export interface ShopFilterState {
  q: string;
  category: string;
  size: string;
  colour: string;
  inStock: boolean;
  sort: ShopSortOption;
  page: number;
}

export function readShopFilterState(params: URLSearchParams): ShopFilterState {
  const page = Math.max(
    1,
    Number.parseInt(params.get("page") || "1", 10) || 1,
  );
  return {
    q: params.get("q")?.trim() || "",
    category: params.get("category")?.trim() || "",
    size: params.get("size")?.trim() || "",
    colour: params.get("colour")?.trim() || "",
    inStock: params.get("inStock") === "true",
    sort: sanitizeShopSort(params.get("sort") ?? undefined),
    page,
  };
}

export function buildShopHref(state: Partial<ShopFilterState>): string {
  const sp = new URLSearchParams();
  if (state.q?.trim()) sp.set("q", state.q.trim());
  if (state.category) sp.set("category", state.category);
  if (state.size) sp.set("size", state.size);
  if (state.colour) sp.set("colour", state.colour);
  if (state.inStock) sp.set("inStock", "true");
  if (state.sort && state.sort !== "newest") sp.set("sort", state.sort);
  if (state.page && state.page > 1) sp.set("page", String(state.page));
  const qs = sp.toString();
  return qs ? `/shop?${qs}` : "/shop";
}
