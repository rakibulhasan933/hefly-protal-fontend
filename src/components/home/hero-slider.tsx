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
import { BrandWordmark } from "@/components/layout/brand-wordmark";
import { ShopImage } from "@/components/shop/shop-image";
import { formatBrandWordmark } from "@/lib/api";
import { formatBdtPaisa, type HomeContentDto } from "@/lib/contracts";
import { cn } from "@/lib/utils";

const DELAY_MS = 5000;
const WRAP = "mx-auto w-full max-w-[1320px] px-3 pt-3 sm:px-5";
const HERO_SIZES =
  "(max-width: 767px) calc(100vw - 1.5rem), (min-width: 1320px) 1280px, calc(100vw - 2.5rem)";
const CONTROL =
  "inline-flex size-11 items-center justify-center rounded-lg border border-white/40 bg-black/30 text-white hover:bg-black/60";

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
      <section className={WRAP}>
        <div className="flex min-h-[420px] flex-col justify-between gap-8 rounded-2xl border border-black/15 bg-white p-6 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:min-h-[540px] sm:p-10">
          <div className="pt-2">
            <BrandWordmark
              name={displayBrand}
              imageClassName="h-10 sm:h-14"
              className="items-start"
              subtitle="WEAR BETTER · LIVE BOLDER"
            />
          </div>
          <div>
            <h1 className="max-w-xl text-3xl font-black tracking-tight uppercase text-black sm:text-5xl">
              Everyday Menswear Built Right.
            </h1>
            <Link
              href="/shop"
              prefetch={false}
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border-[1.5px] border-black bg-black px-6 text-sm font-bold text-white transition-colors hover:bg-white hover:text-black"
            >
              Shop Collection
              <ArrowRight className="size-4" />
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
      className={WRAP}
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
        className="relative isolate h-[380px] w-full overflow-hidden rounded-2xl bg-background sm:h-[520px] lg:h-[620px]"
      >
        {banners.map((banner, i) => {
          const isActive = i === current;
          const isPrev = i === slide.prev && !isActive;
          const hasSeparateMobile = Boolean(
            banner.mobileImageUrl &&
              banner.mobileImageUrl !== banner.desktopImageUrl,
          );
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
              {hasSeparateMobile ? (
                <>
                  <ShopImage
                    src={banner.desktopImageUrl}
                    alt={banner.title}
                    fill
                    quality={i === 0 ? 85 : 75}
                    priority={i === 0}
                    sizes={HERO_SIZES}
                    className="hidden object-cover object-center md:block"
                  />
                  <ShopImage
                    src={banner.mobileImageUrl}
                    alt={banner.title}
                    fill
                    quality={i === 0 ? 85 : 75}
                    priority={i === 0}
                    sizes={HERO_SIZES}
                    className="block object-cover object-center md:hidden"
                  />
                </>
              ) : (
                <ShopImage
                  src={banner.desktopImageUrl || banner.mobileImageUrl}
                  alt={banner.title}
                  fill
                  quality={i === 0 ? 85 : 75}
                  priority={i === 0}
                  sizes={HERO_SIZES}
                  className="object-cover object-center"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/75"
              />
            </div>
          );
        })}

        <div className="relative z-20 flex h-full flex-col justify-end p-4 text-white sm:p-8">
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
              prefetch={false}
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border-[1.5px] border-white bg-white px-5 text-sm font-extrabold text-black transition-colors hover:bg-black hover:text-white"
            >
              {active.ctaLabel || "Shop Now"}
              <ArrowRight className="size-4" />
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
                    <span className="block h-1 w-full overflow-hidden rounded-full bg-white/35">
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
