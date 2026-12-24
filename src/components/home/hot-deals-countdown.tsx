"use client";

import * as React from "react";

function computeRemaining(targetMs: number) {
  const total = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
  return [
    Math.floor(total / 86400),
    Math.floor((total % 86400) / 3600),
    Math.floor((total % 3600) / 60),
    total % 60,
  ];
}

const LABELS = ["Days", "Hours", "Minutes", "Seconds"];

export function HotDealsCountdown({ targetIso }: { targetIso: string | null }) {
  const [time, setTime] = React.useState<number[] | null>(null);
  const targetMs = targetIso ? Date.parse(targetIso) : NaN;

  React.useEffect(() => {
    if (!Number.isFinite(targetMs)) return;
    const tick = () => setTime(computeRemaining(targetMs));
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [targetMs]);

  // No end date means no countdown
  if (!Number.isFinite(targetMs)) return null;

  return (
    <div
      className="mb-5 grid max-w-sm grid-cols-4 gap-2 sm:gap-3"
      role="timer"
      aria-label="Hot deals countdown"
    >
      {LABELS.map((label, i) => (
        <div
          key={label}
          className="rounded-2xl border border-black/15 bg-white px-2 py-3 text-center shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white"
        >
          <b className="block text-xl font-black text-black tabular-nums sm:text-2xl">
            {time ? String(time[i]).padStart(2, "0") : "--"}
          </b>
          <span className="mt-1 block text-[11px] font-semibold text-neutral-600">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
