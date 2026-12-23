"use client";

import * as React from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { BD_CITIES, type BdCityOption } from "@/lib/bd-cities";
import { formatBdtPaisa } from "@/lib/contracts";
import { cn } from "@/lib/utils";

export function CityCombobox({
  id,
  value,
  onChange,
  insideDhakaPaisa,
  outsideDhakaPaisa,
  invalid = false,
}: {
  id?: string;
  value: string;
  onChange: (city: BdCityOption) => void;
  insideDhakaPaisa: number;
  outsideDhakaPaisa: number;
  invalid?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 20);
    const onOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BD_CITIES;
    return BD_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.division.toLowerCase().includes(q),
    );
  }, [query]);

  const selectedObj = BD_CITIES.find(
    (c) => c.name.toLowerCase() === value.trim().toLowerCase(),
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-controls="bd-city-listbox"
        aria-expanded={open}
        aria-invalid={invalid}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex min-h-11 w-full items-center justify-between gap-2 rounded-none border bg-white px-3 text-left text-sm transition-colors hover:border-black",
          invalid ? "border-destructive" : "border-input",
        )}
      >
        <span className={cn("truncate", !value && "text-muted-foreground")}>
          {selectedObj
            ? `${selectedObj.name} (${selectedObj.zone === "inside_dhaka" ? `Inside Dhaka · ${formatBdtPaisa(insideDhakaPaisa)}` : `Outside Dhaka · ${formatBdtPaisa(outsideDhakaPaisa)}`})`
            : value || "Select city / district..."}
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.9} />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 border border-black bg-white shadow-md">
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <Search className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.9} />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city or district (e.g. Dhaka, Chattogram)..."
              aria-label="Search Bangladesh cities"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>

          <ul
            id="bd-city-listbox"
            role="listbox"
            aria-label="Bangladesh cities"
            className="max-h-60 overflow-y-auto divide-y divide-border/50"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-muted-foreground">
                No matching district found.
              </li>
            ) : (
              filtered.map((city) => {
                const isSelected =
                  city.name.toLowerCase() === value.trim().toLowerCase();
                const fee =
                  city.zone === "inside_dhaka"
                    ? insideDhakaPaisa
                    : outsideDhakaPaisa;
                return (
                  <li key={city.name}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(city);
                        setQuery("");
                        setOpen(false);
                      }}
                      className={cn(
                        "flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-muted",
                        isSelected && "bg-background font-bold",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <Check
                          className={cn(
                            "size-3.5 shrink-0",
                            isSelected ? "opacity-100" : "opacity-0",
                          )}
                          strokeWidth={2.2}
                        />
                        <span className="font-semibold text-foreground">
                          {city.name}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {city.division}
                        </span>
                      </div>
                      <span className="shrink-0 font-bold tabular-nums text-foreground">
                        {city.zone === "inside_dhaka" ? "Inside Dhaka" : "Outside"} ·{" "}
                        {formatBdtPaisa(fee)}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
