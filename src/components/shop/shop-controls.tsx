"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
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
const COLOURS = [
  { name: "Black", hex: "#111111" },
  { name: "White", hex: "#ffffff" },
  { name: "Blue", hex: "#2563eb" },
  { name: "Navy", hex: "#172554" },
  { name: "Olive", hex: "#5f6b2d" },
  { name: "Grey", hex: "#8b9096" },
];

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

type FilterProps = {
  state: ShopFilterState;
  categories: CategoryPublicDto[];
  onUpdate: (patch: Partial<ShopFilterState>) => void;
  disabled?: boolean;
};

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

function Group({
  title,
  selected,
  children,
}: {
  title: string;
  selected?: string;
  children: React.ReactNode;
}) {
  return (
    <details open className="group border-b border-black/15 last:border-b-0">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 [&::-webkit-details-marker]:hidden">
        <span className="text-sm font-extrabold">{title}</span>
        <span className="ml-auto truncate text-xs text-muted-foreground">
          {selected}
        </span>
        <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
  );
}

function FilterGroups({ state, categories, onUpdate, disabled = false }: FilterProps) {
  const options = [
    { id: "all", slug: "", name: "All Categories" },
    ...categories,
  ];
  const categoryName = categories.find((c) => c.slug === state.category)?.name;

  return (
    <div>
      <button
        type="button"
        role="switch"
        aria-checked={state.inStock}
        disabled={disabled}
        onClick={() => onUpdate({ inStock: !state.inStock, page: 1 })}
        className="flex min-h-14 w-full items-center justify-between border-b border-black/15 px-4 text-sm font-extrabold"
      >
        In stock only
        <span
          aria-hidden="true"
          className={cn(
            "flex h-6 w-11 items-center rounded-full p-0.5 transition-colors",
            state.inStock ? "bg-black" : "bg-black/25",
          )}
        >
          <span
            className={cn(
              "size-5 rounded-full bg-white transition-transform",
              state.inStock && "translate-x-5",
            )}
          />
        </span>
      </button>

      <Group title="Category" selected={categoryName}>
        <div className="flex flex-col">
          {options.map((cat) => {
            const active = state.category === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                disabled={disabled}
                onClick={() => onUpdate({ category: cat.slug, page: 1 })}
                className="group/row flex min-h-11 items-center gap-3 text-left text-sm"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-[18px] shrink-0 items-center justify-center rounded-full border",
                    active
                      ? "border-black bg-black"
                      : "border-black/40 group-hover/row:border-black",
                  )}
                >
                  {active && (
                    <span className="size-1.5 rounded-full bg-white" />
                  )}
                </span>
                <span
                  className={cn(
                    active ? "font-bold" : "group-hover/row:underline",
                  )}
                >
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Size" selected={state.size}>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((sz) => {
            const active = state.size === sz;
            return (
              <button
                key={sz}
                type="button"
                aria-pressed={active}
                disabled={disabled}
                onClick={() => onUpdate({ size: active ? "" : sz, page: 1 })}
                className={cn(
                  "h-11 rounded-lg border text-sm font-bold transition-colors",
                  active
                    ? "border-black bg-black text-white"
                    : "border-black/25 hover:border-black hover:bg-black/5",
                )}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Colour" selected={state.colour}>
        <div className="grid grid-cols-2 gap-2">
          {COLOURS.map(({ name, hex }) => {
            const active = state.colour === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                disabled={disabled}
                onClick={() =>
                  onUpdate({ colour: active ? "" : name, page: 1 })
                }
                className={cn(
                  "flex min-h-11 items-center gap-2 rounded-lg border px-2 text-sm transition-colors",
                  active
                    ? "border-black font-bold"
                    : "border-black/20 hover:border-black",
                )}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: hex }}
                  className="flex size-6 shrink-0 items-center justify-center rounded-full border border-black/30"
                >
                  {active && (
                    <Check
                      className={cn(
                        "size-3.5",
                        name === "White" ? "text-black" : "text-white",
                      )}
                      strokeWidth={3}
                    />
                  )}
                </span>
                {name}
              </button>
            );
          })}
        </div>
      </Group>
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
  const [isPending, startTransition] = React.useTransition();
  const count = [
    state.q,
    state.category,
    state.size,
    state.colour,
    state.inStock,
  ].filter(Boolean).length;

  return (
    <aside
      aria-label="Filters"
      className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] w-64 shrink-0 flex-col overflow-hidden rounded-2xl border border-black/15 bg-white shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white lg:flex"
    >
      <div className="flex min-h-14 items-center justify-between bg-black px-4 text-white">
        <h2 className="flex items-center gap-2 text-base font-extrabold">
          <SlidersHorizontal className="size-4" />
          Filters{count > 0 && ` (${count})`}
        </h2>
        {count > 0 && (
          <button
            type="button"
            onClick={() =>
              startTransition(() => router.push("/shop", { scroll: false }))
            }
            disabled={isPending}
            className="min-h-11 text-xs font-bold underline underline-offset-4 disabled:opacity-50"
          >
            Reset
          </button>
        )}
      </div>
      <div className="min-h-0 overflow-y-auto">
        <FilterGroups
          state={state}
          categories={categories}
          disabled={isPending}
          onUpdate={(patch) =>
            startTransition(() =>
              router.push(buildShopHref({ ...state, ...patch }), {
                scroll: false,
              }),
            )
          }
        />
      </div>
    </aside>
  );
}

export function ShopToolbar({
  state,
  categories,
  totalSlot,
}: {
  state: ShopFilterState;
  categories: CategoryPublicDto[];
  totalSlot: React.ReactNode;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  const update = (patch: Partial<ShopFilterState>) => {
    setMobileOpen(false);
    startTransition(() =>
      router.push(buildShopHref({ ...state, ...patch }), { scroll: false }),
    );
  };

  const clear = () => {
    setMobileOpen(false);
    startTransition(() => router.push("/shop", { scroll: false }));
  };

  const categoryName =
    categories.find((c) => c.slug === state.category)?.name ?? state.category;

  const chips = [
    state.q && { label: `“${state.q}”`, patch: { q: "" } },
    state.category && { label: categoryName, patch: { category: "" } },
    state.size && { label: `Size ${state.size}`, patch: { size: "" } },
    state.colour && { label: state.colour, patch: { colour: "" } },
    state.inStock && { label: "In stock", patch: { inStock: false } },
  ].filter(Boolean) as { label: string; patch: Partial<ShopFilterState> }[];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 border-y border-black/15 py-3">
        <div className="flex items-center gap-3">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  className="min-h-11 rounded-xl border-black/20 bg-white lg:hidden"
                >
                  <SlidersHorizontal className="size-4" />
                  <span>Filters{chips.length ? ` (${chips.length})` : ""}</span>
                </Button>
              }
            />
            <SheetContent side="left" className="bg-white p-0">
              <SheetHeader>
                <SheetTitle className="text-lg font-black">Filters</SheetTitle>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto px-1 pb-6">
                <FilterGroups
                  state={state}
                  categories={categories}
                  disabled={isPending}
                  onUpdate={update}
                />
              </div>
            </SheetContent>
          </Sheet>

          {totalSlot}
        </div>

        <Select
          value={state.sort}
            disabled={isPending}
          onValueChange={(val) => {
            if (val && (SHOP_SORT_OPTIONS as readonly string[]).includes(val)) {
              update({ sort: val as ShopSortOption, page: 1 });
            }
          }}
        >
          <SelectTrigger
            aria-label="Sort products"
            className="w-44 rounded-xl border-black/20 bg-white"
          >
            <SelectValue>{SORT_LABELS[state.sort]}</SelectValue>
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

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              aria-label={`Remove filter ${chip.label}`}
              onClick={() => update({ ...chip.patch, page: 1 })}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-black/20 bg-white px-3 text-xs font-semibold text-black hover:border-black hover:bg-black hover:text-white"
            >
              {chip.label}
              <X className="size-3.5" />
            </button>
          ))}
          <button
            type="button"
            onClick={clear}
            className="min-h-9 px-2 text-xs font-bold underline underline-offset-4"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
