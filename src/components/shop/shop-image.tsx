"use client";

import * as React from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

type ShopImageProps = Omit<ImageProps, "onError" | "src"> & {
  src: ImageProps["src"] | null | undefined;
  fallbackText?: string;
  fallbackClassName?: string;
};

export function ShopImage({
  src,
  alt,
  fallbackText = "Hefly",
  fallbackClassName,
  className,
  quality = 75,
  priority,
  loading,
  fetchPriority,
  ...rest
}: ShopImageProps) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const srcKey = typeof src === "string" ? src : "";
  const isMissing = !src || (srcKey !== "" && failedSrc === srcKey);

  if (isMissing) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackText}
        className={cn(
          "flex h-full w-full items-center justify-center bg-background text-xs font-extrabold uppercase tracking-widest text-muted-foreground select-none",
          fallbackClassName,
        )}
      >
        {fallbackText}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      quality={quality}
      preload={Boolean(priority)}
      loading={priority ? "eager" : (loading ?? "lazy")}
      fetchPriority={priority ? "high" : fetchPriority}
      decoding="async"
      className={cn("object-cover object-top", className)}
      onError={() => {
        if (srcKey) setFailedSrc(srcKey);
      }}
      {...rest}
    />
  );
}
