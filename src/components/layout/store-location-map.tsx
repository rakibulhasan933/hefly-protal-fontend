import { ExternalLink, MapPin } from "lucide-react";
import type { PublicSettingsDto } from "@/lib/contracts";
import { cn } from "@/lib/utils";

function getSafeGoogleMapsEmbedUrl(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  const candidate = raw.trim();
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();
    const ok =
      (host === "www.google.com" && path.startsWith("/maps/embed")) ||
      (host === "maps.google.com" && path.startsWith("/maps"));
    return ok ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function getSafeGoogleMapsDirectionsUrl(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  const candidate = raw.trim();
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "www.google.com" ||
      host === "maps.google.com" ||
      host === "google.com" ||
      host === "maps.app.goo.gl"
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function StoreLocationMap({
  contact,
  heightClass = "h-[180px] sm:h-[200px]",
  className,
}: {
  contact: PublicSettingsDto["shopContact"];
  heightClass?: string;
  className?: string;
}) {
  if (!contact.mapEnabled) return null;

  const safeEmbedUrl = getSafeGoogleMapsEmbedUrl(contact.mapEmbedUrl);
  if (!safeEmbedUrl) return null;

  const safeDirectionsUrl = getSafeGoogleMapsDirectionsUrl(
    contact.mapDirectionsUrl,
  );
  const mapTitle = contact.mapTitle?.trim() || "Visit HeFly";
  const addressLabel =
    contact.mapAddressLabel?.trim() || contact.address?.trim() || "";

  return (
    <div
      className={cn(
        "rounded-none border border-neutral-300 bg-white overflow-hidden",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-3 py-2">
        <div className="min-w-0 flex items-center gap-2">
          <MapPin className="size-3.5 shrink-0 text-black" strokeWidth={1.9} />
          <div className="min-w-0">
            <p className="truncate text-[11px] font-extrabold uppercase tracking-wider text-foreground">
              {mapTitle}
            </p>
            {addressLabel && (
              <p className="truncate text-[11px] text-muted-foreground">
                {addressLabel}
              </p>
            )}
          </div>
        </div>

        {safeDirectionsUrl && (
          <a
            href={safeDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-none border border-neutral-300 bg-white px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground hover:border-black hover:bg-black hover:text-white transition-colors"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="size-3" strokeWidth={1.9} />
          </a>
        )}
      </div>

      <div className={cn("w-full bg-neutral-100", heightClass)}>
        <iframe
          src={safeEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title={mapTitle}
          className="h-full w-full border-0"
          allowFullScreen
        />
      </div>
    </div>
  );
}
