import { ArrowUpRight, MapPin } from "lucide-react";
import type { PublicSettingsDto } from "@/lib/contracts";
import { cn } from "@/lib/utils";

function getSafeGoogleMapsEmbedUrl(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  let candidate = raw.trim();
  if (!candidate) return null;
  if (/<iframe/i.test(candidate)) {
    const match = candidate.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    if (!match) return null;
    candidate = (match[1] || match[2] || "").trim();
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();
    const ok =
      ((host === "www.google.com" || host === "google.com") &&
        (path.startsWith("/maps/embed") ||
          (path.startsWith("/maps") &&
            parsed.searchParams.get("output") === "embed"))) ||
      (host === "maps.google.com" &&
        (path.startsWith("/maps") ||
          parsed.searchParams.get("output") === "embed"));
    return ok ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function getSafeGoogleMapsDirectionsUrl(
  raw: string | null | undefined,
  fallbackQuery: string,
): string | null {
  const candidate = raw?.trim();
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === "https:") {
        const host = parsed.hostname.toLowerCase();
        if (
          host === "www.google.com" ||
          host === "maps.google.com" ||
          host === "google.com" ||
          host === "maps.app.goo.gl"
        ) {
          return parsed.toString();
        }
      }
    } catch {
      // Fall back to safe search link below
    }
  }
  const query = fallbackQuery.trim();
  if (!query) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function StoreLocationMap({
  contact,
  heightClass = "h-[140px] sm:h-[155px]",
  className,
  fallbackCard = false,
  mobileHideWhenDisabled = false,
}: {
  contact: PublicSettingsDto["shopContact"];
  heightClass?: string;
  className?: string;
  fallbackCard?: boolean;
  mobileHideWhenDisabled?: boolean;
}) {
  const safeEmbedUrl = contact.mapEnabled
    ? getSafeGoogleMapsEmbedUrl(contact.mapEmbedUrl)
    : null;
  const mapTitle = contact.mapTitle?.trim() || "VISIT HEFLY";
  const addressLabel =
    contact.mapAddressLabel?.trim() || contact.address?.trim() || "";
  const safeDirectionsUrl = getSafeGoogleMapsDirectionsUrl(
    contact.mapDirectionsUrl,
    addressLabel || contact.brandName || "HeFly Bangladesh",
  );
  const hours = contact.businessHours?.trim() || "";

  if (!safeEmbedUrl) {
    if (!fallbackCard) return null;
    return (
      <div
        className={cn(
          "rounded-2xl border border-black/15 bg-white p-4 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)]",
          mobileHideWhenDisabled && "hidden md:block",
          className,
        )}
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <MapPin className="size-4" strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-black">
              {mapTitle}
            </p>
            {addressLabel && (
              <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">
                {addressLabel}
              </p>
            )}
          </div>
        </div>
        {(safeDirectionsUrl || hours) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2.5 text-xs">
            {safeDirectionsUrl ? (
              <a
                href={safeDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-black hover:underline"
              >
                <span>Open in Google Maps</span>
                <ArrowUpRight className="size-3.5" strokeWidth={2.2} />
              </a>
            ) : (
              <span />
            )}
            {hours && (
              <span className="text-[11px] font-medium text-neutral-500">
                {hours}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl border border-black/15 bg-white p-4 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)]",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <MapPin className="size-4" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-extrabold uppercase tracking-wider text-black">
            {mapTitle}
          </p>
          {addressLabel && (
            <p className="truncate text-xs text-neutral-600">{addressLabel}</p>
          )}
        </div>
      </div>

      <div
        className={cn(
          "mt-3 w-full overflow-hidden rounded-xl border border-black/10 bg-neutral-100",
          heightClass,
        )}
      >
        <iframe
          src={safeEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={mapTitle}
          className="h-full w-full border-0"
          allowFullScreen
        />
      </div>

      {(safeDirectionsUrl || hours) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          {safeDirectionsUrl ? (
            <a
              href={safeDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-black hover:underline"
            >
              <span>Open in Google Maps</span>
              <ArrowUpRight className="size-3.5" strokeWidth={2.2} />
            </a>
          ) : (
            <span />
          )}
          {hours && (
            <span className="text-[11px] font-medium text-neutral-500">
              {hours}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
