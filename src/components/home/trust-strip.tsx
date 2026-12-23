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

// ক্রম অনুযায়ী প্রতিটি সুবিধার আলাদা রং
const TONES = [
  { tile: "bg-emerald-50", icon: "bg-emerald-700", text: "text-emerald-800" },
  { tile: "bg-blue-50", icon: "bg-blue-700", text: "text-blue-800" },
  { tile: "bg-amber-50", icon: "bg-amber-700", text: "text-amber-800" },
  { tile: "bg-rose-50", icon: "bg-rose-700", text: "text-rose-800" },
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
    <ul className="grid grid-cols-2 gap-px border border-neutral-300 bg-neutral-300 lg:grid-cols-4">
      {list.map((item, i) => {
        const Icon = ICONS[item.icon] ?? HandCoins;
        const tone = TONES[i % TONES.length];
        const tel = item.icon === "phone" && hotline ? hotline : null;
        const content = (
          <>
            <span
              className={`flex size-10 shrink-0 items-center justify-center text-white sm:size-12 ${tone.icon}`}
            >
              <Icon
                className="size-5 sm:size-6"
                strokeWidth={1.75}
                aria-hidden
              />
            </span>
            <span className={`min-w-0 text-left leading-tight ${tone.text}`}>
              <span className="block text-[13px] font-extrabold sm:text-base">
                {item.label}
              </span>
              {tel && (
                <span className="mt-0.5 block text-xs font-bold tabular-nums underline underline-offset-2 sm:text-sm">
                  {tel}
                </span>
              )}
            </span>
          </>
        );
        const box =
          "flex h-full min-h-[72px] items-center gap-2.5 p-3 sm:gap-3 lg:justify-center";
        return (
          <li key={i} className={tone.tile}>
            {tel ? (
              <a href={`tel:${tel.replace(/[^\d+]/g, "")}`} className={box}>
                {content}
              </a>
            ) : (
              <div className={box}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
