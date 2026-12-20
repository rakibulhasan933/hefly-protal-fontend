"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  SHOP_SORT_OPTIONS,
  type CategoryPublicDto,
  type ShopSortOption,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

const SIZES = ["S", "M", "L", "XL", "XXL"] as const;
const COLOURS = ["Black", "White", "Blue", "Navy", "Olive", "Grey"] as const;

const SORT_LABELS: Record<ShopSortOption, string> = {
  newest: "Newest",
  best_selling: "Best Selling",
  top_rated: "Top Rated",
  biggest_discount: "Biggest Discount",
};

export interface ShopFilterState {
  q: string;
  category: string;
  size: string;
  colour: string;
  inStock: boolean;
  sort: ShopSortOption;
  page: number;
}

function buildShopHref(state: Partial<ShopFilterState>): string {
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

function FilterGroups({
  state,
  categories,
  onUpdate,
  onClear,
}: {
  state: ShopFilterState;
  categories: CategoryPublicDto[];
  onUpdate: (patch: Partial<ShopFilterState>) => void;
  onClear: () => void;
}) {
  const hasFilters = Boolean(
    state.q || state.category || state.size || state.colour || state.inStock,
  );

  return (
    <div className="space-y-6">
      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex min-h-10 w-full items-center justify-center gap-2 border border-border bg-white px-3 text-xs font-bold uppercase tracking-wider hover:bg-muted"
        >
          <X className="size-3.5" strokeWidth={2} />
          <span>Clear All Filters</span>
        </button>
      )}

      {/* Categories */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-[0.12em]">
          Category
        </h3>
        <div className="mt-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => onUpdate({ category: "", page: 1 })}
            className={cn(
              "flex min-h-10 items-center justify-between border px-3 text-left text-xs font-semibold transition-colors",
              state.category === ""
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-white hover:bg-muted",
            )}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                onUpdate({
                  category: state.category === cat.slug ? "" : cat.slug,
                  page: 1,
                })
              }
              className={cn(
                "flex min-h-10 items-center justify-between border px-3 text-left text-xs font-semibold transition-colors",
                state.category === cat.slug
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white hover:bg-muted",
              )}
            >
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-[0.12em]">
          Size
        </h3>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          {SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() =>
                onUpdate({ size: state.size === sz ? "" : sz, page: 1 })
              }
              className={cn(
                "min-h-11 border text-xs font-bold uppercase transition-colors",
                state.size === sz
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white hover:bg-muted",
              )}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Colour */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-[0.12em]">
          Colour
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {COLOURS.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() =>
                onUpdate({ colour: state.colour === col ? "" : col, page: 1 })
              }
              className={cn(
                "min-h-10 border px-3 text-xs font-semibold transition-colors",
                state.colour === col
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white hover:bg-muted",
              )}
            >
              {col}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-border pt-4">
        <Label
          htmlFor="shop-instock-toggle"
          className="cursor-pointer justify-between"
        >
          <span>In Stock Only</span>
          <Checkbox
            id="shop-instock-toggle"
            checked={state.inStock}
            onCheckedChange={(checked) =>
              onUpdate({ inStock: Boolean(checked), page: 1 })
            }
          />
        </Label>
      </div>
    </div>
  );
}

export function ShopSidebar({
  state,
  categories,
}: {
  state: ShopFilterState;
  categories: CategoryPublicDto[];
}) {
  const router = useRouter();

  const update = (patch: Partial<ShopFilterState>) => {
    router.push(buildShopHref({ ...state, ...patch }));
  };

  const clear = () => {
    router.push("/shop");
  };

  return (
    <aside className="hidden lg:block lg:w-64 shrink-0 border border-border bg-white p-5 self-start">
      <FilterGroups
        state={state}
        categories={categories}
        onUpdate={update}
        onClear={clear}
      />
    </aside>
  );
}

export function ShopToolbar({
  state,
  total,
  categories,
}: {
  state: ShopFilterState;
  total: number;
  categories: CategoryPublicDto[];
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const update = (patch: Partial<ShopFilterState>) => {
    setMobileOpen(false);
    router.push(buildShopHref({ ...state, ...patch }));
  };

  const clear = () => {
    setMobileOpen(false);
    router.push("/shop");
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-white p-3 sm:p-4">
      <div className="flex items-center gap-3">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger
            render={
              <Button variant="outline" className="lg:hidden">
                <SlidersHorizontal className="size-4" strokeWidth={1.9} />
                <span>Filters</span>
              </Button>
            }
          />
          <SheetContent side="left" className="p-0">
            <SheetHeader className="bg-background">
              <SheetTitle className="text-sm font-bold uppercase tracking-wider">
                Filter Collection
              </SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-5">
              <FilterGroups
                state={state}
                categories={categories}
                onUpdate={update}
                onClear={clear}
              />
            </div>
          </SheetContent>
        </Sheet>

        <p className="text-xs font-semibold text-muted-foreground tabular-nums">
          {total} product{total === 1 ? "" : "s"}
          {state.q ? ` for "${state.q}"` : ""}
        </p>
      </div>

      {/* Approved sort options ONLY (no price sort) */}
      <div className="flex items-center gap-2">
        <span className="hidden text-xs font-bold uppercase tracking-wider text-muted-foreground sm:inline">
          Sort
        </span>
        <Select
          value={state.sort}
          onValueChange={(val) => {
            if (val && (SHOP_SORT_OPTIONS as readonly string[]).includes(val)) {
              update({ sort: val as ShopSortOption, page: 1 });
            }
          }}
        >
          <SelectTrigger aria-label="Sort products" className="w-44">
            <SelectValue placeholder="Newest" />
          </SelectTrigger>
          <SelectContent>
            {SHOP_SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt} value={opt}>
                {SORT_LABELS[opt]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
