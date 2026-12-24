"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Displays admin-configured brand logo image if set, falling back to the
 * geometric HEFLY SVG mark (matching hefly-web-kit & brand photo) in pure black.
 */
export function BrandWordmark({
  name,
  logoUrl,
  className,
  imageClassName,
  subtitle,
  splitAccentOnMobile = false,
}: {
  name: string;
  logoUrl?: string | null;
  className?: string;
  imageClassName?: string;
  subtitle?: string | null;
  splitAccentOnMobile?: boolean;
}) {
  const [failedUrl, setFailedUrl] = React.useState<string | null>(null);
  const cleanLogo = logoUrl?.trim() || null;
  const showImage = Boolean(cleanLogo && failedUrl !== cleanLogo);
  const isDefaultBrand = !name || name.trim().toLowerCase() === "hefly";

  return (
    <span
      className={cn(
        "inline-flex flex-col items-center justify-center select-none",
        className,
      )}
    >
      {showImage && cleanLogo ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={cleanLogo}
          alt={name}
          onError={() => setFailedUrl(cleanLogo)}
          className={cn(
            "h-6 w-auto max-w-[165px] object-contain sm:h-7",
            imageClassName,
          )}
        />
      ) : isDefaultBrand ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 825 100"
          role="img"
          aria-label={name || "HEFLY"}
          className={cn(
            "h-4 w-auto max-w-[130px] fill-current text-black sm:h-6 sm:max-w-none",
            imageClassName,
          )}
        >
          <g fill="currentColor">
            <path
              transform="translate(0 0)"
              d="M0 0H22V100H0Z M124 0H146V100H124Z M22 48Q73 26 124 48V68Q73 40 22 68Z M73 10L90 27L73 36L56 27Z"
            />
            <path
              transform="translate(194 0)"
              d="M30 0H125V19H30Q22 19 22 27V41H112V59H22V73Q22 81 30 81H125V100H30Q0 100 0 72V28Q0 0 30 0Z"
            />
            <path
              transform="translate(367 0)"
              className={
                splitAccentOnMobile ? "fill-[#1E3A5F] md:fill-current" : undefined
              }
              d="M30 0H118V19H30Q22 19 22 27V42H106V60H22V100H0V28Q0 0 30 0Z"
            />
            <path
              transform="translate(533 0)"
              className={
                splitAccentOnMobile ? "fill-[#1E3A5F] md:fill-current" : undefined
              }
              d="M0 0H22V73Q22 81 30 81H112V100H30Q0 100 0 72Z"
            />
            <path
              transform="translate(687 0)"
              className={
                splitAccentOnMobile ? "fill-[#1E3A5F] md:fill-current" : undefined
              }
              d="M0 0H28L69 41L110 0H138L80 58V100H58V58Z"
            />
          </g>
        </svg>
      ) : splitAccentOnMobile ? (
        <span className="font-sans whitespace-nowrap text-2xl font-black uppercase tracking-[0.22em]">
          <span className="text-black">{name.slice(0, 2)}</span>
          <span className="text-[#1E3A5F] md:text-black">{name.slice(2)}</span>
        </span>
      ) : (
        <span className="font-sans whitespace-nowrap text-xl font-black uppercase tracking-[0.22em] text-black sm:text-2xl">
          {name}
        </span>
      )}
      {subtitle && (
        <span className="mt-1.5 text-[9px] font-bold uppercase tracking-[0.28em] text-neutral-700 sm:text-[10px]">
          {subtitle}
        </span>
      )}
    </span>
  );
}
