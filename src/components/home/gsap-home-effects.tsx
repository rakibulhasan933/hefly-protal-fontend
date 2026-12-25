"use client";

import * as React from "react";

export function GsapHomeEffects({ children }: { children: React.ReactNode }) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;

    const sections = root.querySelectorAll<HTMLElement>("[data-gsap-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.classList.add(
            "motion-safe:animate-in",
            "motion-safe:fade-in",
            "motion-safe:duration-300",
          );
          observer.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.05 },
    );

    for (const el of sections) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
