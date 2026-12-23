/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { ShopImage } from "@/components/shop/shop-image";
import { formatBrandWordmark } from "@/lib/api";
import { formatBdtPaisa, type HomeContentDto } from "@/lib/contracts";
import { cn } from "@/lib/utils";

const DELAY_MS = 5000;
const BRAND =
  "font-brand block font-bold leading-[0.95] tracking-[0.01em] text-[clamp(4rem,17vw,11rem)] select-none";
const CONTROL =
  "inline-flex size-11 items-center justify-center border border-white/40 bg-black/30 text-white hover:bg-black/60";

export function HeroSlider({
  banners,
  brandName = "HeFly",
}: {
  banners: HomeContentDto["banners"];
  brandName?: string;
}) {
  const displayBrand = formatBrandWordmark(brandName);
  const [slide, setSlide] = React.useState<{
    index: number;
    prev: number | null;
    dir: number;
  }>({ index: 0, prev: null, dir: 1 });
  const [paused, setPaused] = React.useState(false);
  const touchStartX = React.useRef<number | null>(null);
  const count = banners.length;
  const current = slide.index < count ? slide.index : 0;

  const go = (step: number) => {
    if (count > 1)
      setSlide((s) => ({
        index: (s.index + step + count) % count,
        prev: s.index,
        dir: step,
      }));
  };

  const show = (i: number) => {
    if (i !== current)
      setSlide({ index: i, prev: current, dir: i > current ? 1 : -1 });
  };

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPaused(true);
    }
  }, []);

  // Restarts on every slide change, so a manual click gets a full delay
  React.useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = window.setTimeout(
      () =>
        setSlide((s) => ({
          index: (s.index + 1) % count,
          prev: s.index,
          dir: 1,
        })),
      DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [slide.index, count, paused]);

  if (count === 0) {
    return (
      <section className="mx-auto max-w-[1320px] px-3 pt-4 sm:px-5">
        <div className="flex min-h-[420px] flex-col justify-between gap-8 border border-border bg-white p-6 sm:min-h-[560px] sm:p-10">
          <span className={cn(BRAND, "text-foreground")}>{displayBrand}</span>
          <div>
            <h1 className="max-w-xl text-3xl font-black tracking-tight uppercase sm:text-5xl">
              Everyday Menswear Built Right.
            </h1>
            <Link
              href="/shop"
              className="mt-5 inline-flex min-h-11 items-center gap-2 bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
            >
              <span>Shop Collection</span>
              <ArrowRight className="size-4" strokeWidth={1.9} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const active = banners[current];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="mt-2 w-full"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta =
          (e.changedTouches[0]?.clientX ?? touchStartX.current) -
          touchStartX.current;
        if (Math.abs(delta) > 40) go(delta < 0 ? 1 : -1);
        touchStartX.current = null;
      }}
    >
      <div
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        className="relative h-[500px] w-full overflow-hidden bg-background sm:h-[600px] lg:h-[680px]"
      >
        {banners.map((banner, i) => {
          const isActive = i === current;
          const isPrev = i === slide.prev && !isActive;
          return (
            <div
              key={banner.id}
              aria-hidden={!isActive}
              className={cn(
                "absolute inset-0",
                isActive && "z-10",
                isActive &&
                  slide.prev !== null && [
                    "animate-in duration-900 ease-in-out motion-reduce:fade-in",
                    slide.dir === 1
                      ? "motion-safe:slide-in-from-right"
                      : "motion-safe:slide-in-from-left",
                    "motion-safe:[&_img]:animate-in motion-safe:[&_img]:zoom-in-110 motion-safe:[&_img]:duration-1500",
                  ],
                isPrev && "z-[5]",
                !isActive && !isPrev && "pointer-events-none z-0 opacity-0",
              )}
            >
              <ShopImage
                src={banner.desktopImageUrl}
                alt={banner.title}
                fill
                priority={i === 0}
                sizes="100vw"
                className="hidden object-cover object-center md:block"
              />
              <ShopImage
                src={banner.mobileImageUrl || banner.desktopImageUrl}
                alt={banner.title}
                fill
                priority={i === 0}
                sizes="100vw"
                className="block object-cover object-center md:hidden"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/75"
              />
            </div>
          );
        })}

        <div className="relative z-20 mx-auto flex h-full max-w-[1320px] flex-col justify-end p-5 text-white sm:p-8">
          <div
            key={current}
            className="max-w-xl animate-in fade-in slide-in-from-bottom-4 fill-mode-both delay-300 duration-600 motion-reduce:animate-none"
          >
            <h1 className="text-2xl font-black uppercase leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {active.title}
            </h1>
            {active.pricePaisa ? (
              <div className="mt-2.5 flex items-baseline gap-2.5 tabular-nums">
                <span className="text-xl font-extrabold sm:text-2xl">
                  {formatBdtPaisa(active.pricePaisa)}
                </span>
                {active.compareAtPricePaisa &&
                active.compareAtPricePaisa > active.pricePaisa ? (
                  <span className="text-sm text-white/75 line-through">
                    {formatBdtPaisa(active.compareAtPricePaisa)}
                  </span>
                ) : null}
              </div>
            ) : null}
            <Link
              href={active.linkUrl || "/shop"}
              className="mt-4 inline-flex min-h-11 items-center gap-2 bg-white px-5 text-xs font-extrabold uppercase tracking-wider text-foreground hover:bg-background"
            >
              <span>{active.ctaLabel || "Shop Now"}</span>
              <ArrowRight className="size-4" strokeWidth={1.9} />
            </Link>
          </div>

          {count > 1 && (
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/25 pt-4">
              <div className="grid max-w-sm flex-1 grid-flow-col gap-1.5">
                {banners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => show(i)}
                    aria-label={`Show slide ${i + 1}`}
                    className="py-3"
                  >
                    <span className="block h-1 w-full overflow-hidden bg-white/35">
                      {i === current && (
                        <span
                          key={`${current}-${paused}`}
                          className={cn(
                            "block h-full bg-white",
                            !paused &&
                              "animate-in slide-in-from-left ease-linear",
                          )}
                          style={{ animationDuration: `${DELAY_MS}ms` }}
                        />
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous slide"
                  className={CONTROL}
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play slides" : "Pause slides"}
                  className={CONTROL}
                >
                  {paused ? (
                    <Play className="size-4" />
                  ) : (
                    <Pause className="size-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next slide"
                  className={CONTROL}
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
