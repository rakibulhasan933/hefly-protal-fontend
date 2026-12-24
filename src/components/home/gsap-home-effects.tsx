"use client";

import * as React from "react";

export function GsapHomeEffects({ children }: { children: React.ReactNode }) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!rootRef.current || typeof window === "undefined") return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;

    const init = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (cancelled || !rootRef.current) return;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          const sections = gsap.utils.toArray<HTMLElement>("[data-gsap-reveal]");
          for (const el of sections) {
            gsap.from(el, {
              y: 14,
              duration: 0.4,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: el,
                start: "top 92%",
                once: true,
              },
            });
          }
        }, rootRef);
      } catch {
        // Reveal fallback: content remains visible without GSAP
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleId =
      typeof win.requestIdleCallback === "function"
        ? win.requestIdleCallback(() => void init(), { timeout: 600 })
        : null;
    const timer =
      idleId === null ? globalThis.setTimeout(() => void init(), 80) : null;

    return () => {
      cancelled = true;
      if (idleId !== null) win.cancelIdleCallback?.(idleId);
      if (timer !== null) globalThis.clearTimeout(timer);
      ctx?.revert();
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
