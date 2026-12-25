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
  { icon: "globe", label: "Nationwide Delivery" },
  { icon: "refresh_cw", label: "7 Days Exchange" },
  { icon: "phone", label: "Customer Hotline" },
];

const TONES = [
  {
    iconBg: "bg-emerald-50 text-emerald-700",
    sub: "Pay safely at your doorstep",
  },
  {
    iconBg: "bg-sky-50 text-[#1E3A5F]",
    sub: "Fast dispatch across Bangladesh",
  },
  {
    iconBg: "bg-amber-50 text-amber-700",
    sub: "Hassle-free size replacement",
  },
  {
    iconBg: "bg-rose-50 text-rose-700",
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
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {list.map((item, i) => {
        const Icon = ICONS[item.icon] ?? HandCoins;
        const tone = TONES[i % TONES.length]!;
        const tel = item.icon === "phone" && hotline ? hotline : null;

        const inner = (
          <>
            <span
              className={cn(
                "mx-auto flex size-10 shrink-0 items-center justify-center rounded-full",
                tone.iconBg,
              )}
            >
              <Icon className="size-4.5" strokeWidth={1.85} aria-hidden />
            </span>
            <span className="mt-3.5 block text-sm font-extrabold text-black sm:text-base">
              {item.label}
            </span>
            {tel ? (
              <span className="mt-1 block text-xs font-bold text-black tabular-nums underline underline-offset-2">
                {tel}
              </span>
            ) : (
              <span className="mt-1 block text-xs leading-relaxed text-neutral-600">
                {tone.sub}
              </span>
            )}
          </>
        );

        const cardClass =
          "flex h-full min-h-[124px] flex-col items-center justify-center rounded-2xl border border-black/15 bg-white px-4 py-5 text-center shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white transition-all duration-300";

        return (
          <li key={i}>
            {tel ? (
              <a
                href={`tel:${tel.replace(/[^\d+]/g, "")}`}
                className={cn(
                  cardClass,
                  "hover:-translate-y-0.5 hover:border-black hover:shadow-[0_16px_34px_-12px_rgba(0,0,0,0.18)]",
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
