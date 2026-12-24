import {
  Globe,
  HandCoins,
  Headset,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import type { TrustIconKey, TrustSectionConfig } from "@/lib/contracts";
import { cn } from "@/lib/utils";

const ICONS: Record<TrustIconKey, typeof HandCoins> = {
  banknote: HandCoins,
  globe: Globe,
  refresh_cw: RefreshCcw,
  truck: Truck,
  phone: Headset,
  shield_check: ShieldCheck,
  sparkles: Sparkles,
};

const DEFAULTS: NonNullable<TrustSectionConfig["items"]> = [
  { icon: "banknote", label: "Cash on Delivery" },
  { icon: "globe", label: "Worldwide Delivery" },
  { icon: "refresh_cw", label: "7 Days Exchange" },
  { icon: "phone", label: "Customer Hotline" },
];

// Bold color-coded accents per highlight slot
const TONES = [
  {
    accent: "border-t-emerald-700",
    iconBg: "bg-emerald-700 text-white",
    text: "text-emerald-800",
    sub: "Pay safely at your doorstep",
  },
  {
    accent: "border-t-blue-700",
    iconBg: "bg-blue-700 text-white",
    text: "text-blue-800",
    sub: "Fast dispatch across Bangladesh",
  },
  {
    accent: "border-t-amber-700",
    iconBg: "bg-amber-700 text-white",
    text: "text-amber-800",
    sub: "Hassle-free size replacement",
  },
  {
    accent: "border-t-rose-700",
    iconBg: "bg-rose-700 text-white",
    text: "text-rose-800",
    sub: "Direct support daily",
  },
];

export function TrustStrip({
  items,
  hotline,
}: {
  items?: TrustSectionConfig["items"];
  hotline?: string;
}) {
  const list = (items?.length ? items : DEFAULTS).slice(0, 4);
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
      {list.map((item, i) => {
        const Icon = ICONS[item.icon] ?? HandCoins;
        const tone = TONES[i % TONES.length]!;
        const tel = item.icon === "phone" && hotline ? hotline : null;

        const inner = (
          <>
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-xl",
                tone.iconBg,
              )}
            >
              <Icon className="size-5" strokeWidth={1.85} aria-hidden />
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className={cn("block text-sm font-extrabold sm:text-base", tone.text)}>
                {item.label}
              </span>
              {tel ? (
                <span className="mt-0.5 block text-xs font-bold text-black tabular-nums underline underline-offset-2">
                  {tel}
                </span>
              ) : (
                <span className="mt-0.5 block text-xs text-neutral-600">
                  {tone.sub}
                </span>
              )}
            </span>
          </>
        );

        const cardClass = cn(
          "flex h-full min-h-[76px] items-center gap-3.5 rounded-2xl border border-black/15 border-t-4 bg-white p-4 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white transition-all duration-300",
          tone.accent,
        );

        return (
          <li key={i}>
            {tel ? (
              <a
                href={`tel:${tel.replace(/[^\d+]/g, "")}`}
                className={cn(
                  cardClass,
                  "hover:border-black hover:shadow-[0_16px_34px_-12px_rgba(0,0,0,0.18)] hover:-translate-y-0.5",
                )}
              >
                {inner}
              </a>
            ) : (
              <div className={cardClass}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
