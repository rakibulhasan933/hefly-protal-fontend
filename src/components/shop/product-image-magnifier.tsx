"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { ShopImage } from "@/components/shop/shop-image";
import type { ProductImageDto } from "@/lib/contracts";
import { cn } from "@/lib/utils";

const ZOOM_SCALE = 2.5;
const LOUPE_SIZE = 180;

export function ProductImageMagnifier({
  images,
  activeIdx,
  onSelectIdx,
  productName,
  discountPercent,
}: {
  images: ProductImageDto[];
  activeIdx: number;
  onSelectIdx: (idx: number) => void;
  productName: string;
  discountPercent: number;
}) {
  const activeImg = images[activeIdx] ?? images[0] ?? null;
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const loupeRef = React.useRef<HTMLDivElement | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const [hovering, setHovering] = React.useState(false);

  // Mobile fullscreen zoom lightbox state
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [zoomed, setZoomed] = React.useState(false);
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const dragRef = React.useRef<{
    active: boolean;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    baseX: 0,
    baseY: 0,
    moved: false,
  });

  React.useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  React.useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight" && images.length > 1) {
        setZoomed(false);
        setPan({ x: 0, y: 0 });
        onSelectIdx((activeIdx + 1) % images.length);
      }
      if (e.key === "ArrowLeft" && images.length > 1) {
        setZoomed(false);
        setPan({ x: 0, y: 0 });
        onSelectIdx((activeIdx - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, activeIdx, images.length, onSelectIdx]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !activeImg) return;
    const frame = frameRef.current;
    const loupe = loupeRef.current;
    if (!frame || !loupe) return;

    const rect = frame.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const half = LOUPE_SIZE / 2;
      const lx = Math.max(0, Math.min(rect.width - LOUPE_SIZE, x - half));
      const ly = Math.max(0, Math.min(rect.height - LOUPE_SIZE, y - half));
      const pctX = (x / rect.width) * 100;
      const pctY = (y / rect.height) * 100;

      loupe.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      loupe.style.backgroundSize = `${rect.width * ZOOM_SCALE}px ${rect.height * ZOOM_SCALE}px`;
      loupe.style.backgroundPosition = `${pctX}% ${pctY}%`;
    });
  };

  const openLightbox = () => {
    if (!activeImg) return;
    setZoomed(false);
    setPan({ x: 0, y: 0 });
    setLightboxOpen(true);
  };

  const stepImage = (dir: 1 | -1) => {
    if (images.length <= 1) return;
    setZoomed(false);
    setPan({ x: 0, y: 0 });
    onSelectIdx((activeIdx + dir + images.length) % images.length);
  };

  return (
    <div className="space-y-3">
      {/* Primary Gallery Frame */}
      <div className="rounded-2xl border border-black/15 bg-white p-2 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white">
        <div
          ref={frameRef}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse" && activeImg) setHovering(true);
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHovering(false)}
          onClick={(e) => {
            if (window.matchMedia("(hover: none)").matches || e.detail === 1) {
              openLightbox();
            }
          }}
          className="relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50 select-none print:aspect-auto print:h-[110mm]"
        >
          <ShopImage
            src={activeImg?.url ?? null}
            alt={activeImg?.alt || productName}
            fill
            quality={85}
            priority
            sizes="(max-width: 1024px) 95vw, 52vw"
            className="object-cover object-top"
          />

          {/* Desktop fine-pointer glass fabric hover magnifier */}
          {activeImg && (
            <div
              ref={loupeRef}
              aria-hidden="true"
              style={{
                width: `${LOUPE_SIZE}px`,
                height: `${LOUPE_SIZE}px`,
                backgroundImage: `url("${activeImg.url}")`,
                backgroundRepeat: "no-repeat",
              }}
              className={cn(
                "no-print pointer-events-none absolute top-0 left-0 z-20 hidden rounded-2xl border-2 border-black bg-white shadow-2xl transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:block",
                hovering ? "opacity-100" : "opacity-0",
              )}
            />
          )}

          {/* Discount badge */}
          {discountPercent > 0 && (
            <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-red-700 px-2.5 py-1 text-xs font-extrabold text-white tabular-nums">
              -{discountPercent}%
            </span>
          )}

          {/* Subtle desktop fabric inspect prompt */}
          {activeImg && (
            <span
              className={cn(
                "no-print pointer-events-none absolute bottom-3 left-3 z-10 hidden items-center gap-1.5 rounded-full border border-black/15 bg-white/95 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black shadow-xs transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:inline-flex",
                hovering && "opacity-0",
              )}
            >
              <ZoomIn className="size-3.5" strokeWidth={2} />
              <span>Hover to inspect fabric</span>
            </span>
          )}

          {/* Mobile & desktop fullscreen expand button */}
          {activeImg && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openLightbox();
              }}
              aria-label="Open fullscreen image viewer"
              className="no-print absolute right-3 bottom-3 z-10 inline-flex size-11 items-center justify-center rounded-xl border border-black/15 bg-white/95 text-black shadow-xs transition-colors hover:border-black hover:bg-black hover:text-white"
            >
              <Maximize2 className="size-4" strokeWidth={1.9} />
            </button>
          )}
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="no-print grid grid-cols-5 gap-2 sm:grid-cols-6">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => onSelectIdx(idx)}
              aria-label={`View image ${idx + 1}`}
              aria-pressed={idx === activeIdx}
              className={cn(
                "relative aspect-square overflow-hidden rounded-lg bg-white p-0.5 transition-all touch-manipulation",
                idx === activeIdx
                  ? "ring-2 ring-black"
                  : "border border-black/15 opacity-75 hover:opacity-100",
              )}
            >
              <ShopImage
                src={img.url}
                alt={img.alt || productName}
                fill
                quality={65}
                sizes="80px"
                className="rounded-md object-cover object-top"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Zoom Lightbox */}
      {lightboxOpen && activeImg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} fullscreen image viewer`}
          className="no-print fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
        >
          <div className="flex items-center justify-between border-b border-white/15 px-3 py-2.5 sm:px-5">
            <span className="text-xs font-bold uppercase tracking-wider tabular-nums">
              {activeIdx + 1} / {images.length} · {productName}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setZoomed((z) => !z);
                  setPan({ x: 0, y: 0 });
                }}
                aria-label={zoomed ? "Zoom out" : "Zoom in 2.2x"}
                className="inline-flex min-h-11 items-center gap-1.5 border border-white/30 bg-black px-3 text-xs font-bold uppercase hover:bg-white hover:text-black"
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="size-4" strokeWidth={1.9} />
                    <span>1x</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="size-4" strokeWidth={1.9} />
                    <span>2.2x</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen image viewer"
                className="inline-flex size-11 items-center justify-center border border-white/30 bg-black hover:bg-white hover:text-black"
              >
                <X className="size-5" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div
            className={cn(
              "relative flex-1 overflow-hidden flex items-center justify-center p-2 sm:p-6",
              zoomed ? "cursor-grab active:cursor-grabbing touch-none" : "cursor-zoom-in",
            )}
            onPointerDown={(e) => {
              if (!zoomed) return;
              dragRef.current = {
                active: true,
                startX: e.clientX,
                startY: e.clientY,
                baseX: pan.x,
                baseY: pan.y,
                moved: false,
              };
            }}
            onPointerMove={(e) => {
              if (!zoomed || !dragRef.current.active) return;
              const dx = e.clientX - dragRef.current.startX;
              const dy = e.clientY - dragRef.current.startY;
              if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                dragRef.current.moved = true;
              }
              setPan({
                x: Math.max(-240, Math.min(240, dragRef.current.baseX + dx)),
                y: Math.max(-280, Math.min(280, dragRef.current.baseY + dy)),
              });
            }}
            onPointerUp={() => {
              const wasMoved = dragRef.current.moved;
              dragRef.current.active = false;
              dragRef.current.moved = false;
              if (!wasMoved) {
                setZoomed((z) => {
                  if (z) setPan({ x: 0, y: 0 });
                  return !z;
                });
              }
            }}
          >
            <div
              className="relative h-full w-full max-w-3xl max-h-[82vh] transition-transform duration-150"
              style={{
                transform: zoomed
                  ? `translate3d(${pan.x}px, ${pan.y}px, 0) scale(2.2)`
                  : "translate3d(0, 0, 0) scale(1)",
              }}
            >
              <ShopImage
                src={activeImg.url}
                alt={activeImg.alt || productName}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-contain object-center"
              />
            </div>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepImage(-1);
                  }}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex size-11 items-center justify-center border border-white/30 bg-black/80 text-white hover:bg-white hover:text-black"
                >
                  <ChevronLeft className="size-5" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stepImage(1);
                  }}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex size-11 items-center justify-center border border-white/30 bg-black/80 text-white hover:bg-white hover:text-black"
                >
                  <ChevronRight className="size-5" strokeWidth={2} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
