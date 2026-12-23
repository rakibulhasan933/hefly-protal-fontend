"use client";

import * as React from "react";

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeRemaining(targetIso: string | null): CountdownState {
  const targetMs = targetIso
    ? Date.parse(targetIso)
    : Date.now() + 36 * 60 * 60 * 1000;
  const diff = Math.max(
    0,
    (Number.isFinite(targetMs) ? targetMs : Date.now()) - Date.now(),
  );
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export function HotDealsCountdown({ targetIso }: { targetIso: string | null }) {
  const [time, setTime] = React.useState<CountdownState>({
    days: 2,
    hours: 14,
    minutes: 36,
    seconds: 0,
  });

  React.useEffect(() => {
    const immediate = window.setTimeout(() => {
      setTime(computeRemaining(targetIso));
    }, 0);
    const id = window.setInterval(() => {
      setTime(computeRemaining(targetIso));
    }, 1000);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(id);
    };
  }, [targetIso]);

  const blocks = [
    { label: "DAYS", value: time.days },
    { label: "HOURS", value: time.hours },
    { label: "MINUTES", value: time.minutes },
    { label: "SECONDS", value: time.seconds },
  ];

  return (
    <div
      className="mt-5 grid grid-cols-4 gap-2 sm:gap-3 max-w-sm"
      aria-label="Hot deals countdown"
    >
      {blocks.map((b) => (
        <div
          key={b.label}
          className="border border-border bg-white px-2 py-3 text-center"
        >
          <b className="block text-xl font-black tracking-tight tabular-nums sm:text-2xl">
            {String(b.value).padStart(2, "0")}
          </b>
          <span className="mt-1 block text-[10px] font-bold tracking-widest text-muted-foreground">
            {b.label}
          </span>
        </div>
      ))}
    </div>
  );
}
