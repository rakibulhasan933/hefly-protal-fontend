"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ShopImage } from "@/components/shop/shop-image";
import { formatBdtPaisa, type HomeContentDto } from "@/lib/contracts";
import { cn } from "@/lib/utils";

type BannerItem = HomeContentDto["banners"][number];

export function HeroSlider({ banners }: { banners: BannerItem[] }) {
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const touchStartX = React.useRef<number | null>(null);

  const count = banners.length;

  const goNext = React.useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = React.useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  React.useEffect(() => {
    if (count <= 1 || paused) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (count === 0) {
    return (
      <section className="mx-auto max-w-[1320px] px-3 pt-4 sm:px-5">
        <div className="relative flex min-h-[380px] sm:min-h-[460px] flex-col justify-end border border-border bg-white p-6 sm:p-10">
          <h1 className="max-w-xl text-3xl font-black tracking-tight uppercase sm:text-5xl">
            Everyday Menswear Built Right.
          </h1>
          <div className="mt-5">
            <Link
              href="/shop"
              className="inline-flex min-h-11 items-center gap-2 bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
            >
              <span>Shop Collection</span>
              <ArrowRight className="size-4" strokeWidth={1.9} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const active = banners[index] ?? banners[0];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="mx-auto max-w-[1320px] px-3 pt-4 sm:px-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        if (Math.abs(delta) > 40) {
          if (delta < 0) goNext();
          else goPrev();
        }
        touchStartX.current = null;
      }}
    >
      <div
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") goNext();
          if (e.key === "ArrowLeft") goPrev();
        }}
        className="relative h-[430px] w-full overflow-hidden border border-border bg-background outline-none sm:h-[500px] lg:h-[540px]"
      >
        {banners.map((banner, i) => {
          const isCurrent = i === index;
          return (
            <div
              key={banner.id}
              aria-hidden={!isCurrent}
              className={cn(
                "absolute inset-0 transition-opacity duration-500",
                isCurrent ? "z-10 opacity-100" : "z-0 opacity-0 pointer-events-none",
              )}
            >
              {/* Full product picture — desktop */}
              <ShopImage
                src={banner.desktopImageUrl}
                alt={banner.title}
                fill
                priority={i === 0}
                sizes="(max-width: 1320px) 100vw, 1320px"
                className="hidden object-cover object-center md:block"
              />
              {/* Full product picture — mobile */}
              <ShopImage
                src={banner.mobileImageUrl || banner.desktopImageUrl}
                alt={banner.title}
                fill
                priority={i === 0}
                sizes="100vw"
                className="block object-cover object-center md:hidden"
              />

              {/* Subtle bottom gradient for legible text without black side panel */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
              />
            </div>
          );
        })}

        {/* Slide overlay content: headline, price, CTA (no slide kickers) */}
        <div className="relative z-20 flex h-full flex-col justify-end p-5 text-white sm:p-8 lg:p-10">
          <div className="max-w-xl">
            <h1 className="text-2xl font-black tracking-tight uppercase leading-tight sm:text-4xl lg:text-5xl">
              {active.title}
            </h1>

            {active.pricePaisa && (
              <div className="mt-2.5 flex items-baseline gap-2.5 tabular-nums">
                <span className="text-xl font-extrabold sm:text-2xl">
                  {formatBdtPaisa(active.pricePaisa)}
                </span>
                {active.compareAtPricePaisa &&
                  active.compareAtPricePaisa > active.pricePaisa && (
                    <span className="text-sm text-white/75 line-through">
                      {formatBdtPaisa(active.compareAtPricePaisa)}
                    </span>
                  )}
              </div>
            )}

            <div className="mt-4 flex items-center gap-3">
              <Link
                href={active.linkUrl || "/shop"}
                className="inline-flex min-h-11 items-center gap-2 bg-white px-5 text-xs font-extrabold uppercase tracking-wider text-foreground transition-colors hover:bg-background"
              >
                <span>{active.ctaLabel || "Shop Now"}</span>
                <ArrowRight className="size-4" strokeWidth={1.9} />
              </Link>
            </div>
          </div>

          {/* Controls row: counter + progress segments + prev/next arrows */}
          {count > 1 && (
            <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/25 pt-4">
              <div className="flex items-center gap-3 flex-1 max-w-sm">
                <span className="text-xs font-bold tracking-widest tabular-nums">
                  {String(index + 1).padStart(2, "0")} /{" "}
                  {String(count).padStart(2, "0")}
                </span>
                <div className="grid flex-1 grid-flow-col gap-1.5">
                  {banners.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Show slide ${i + 1}`}
                      className="py-2"
                    >
                      <span
                        className={cn(
                          "block h-1 w-full transition-colors",
                          i === index ? "bg-white" : "bg-white/35",
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous slide"
                  className="inline-flex size-11 items-center justify-center border border-white/40 bg-black/30 text-white hover:bg-black/60"
                >
                  <ChevronLeft className="size-5" strokeWidth={1.9} />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next slide"
                  className="inline-flex size-11 items-center justify-center border border-white/40 bg-black/30 text-white hover:bg-black/60"
                >
                  <ChevronRight className="size-5" strokeWidth={1.9} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
