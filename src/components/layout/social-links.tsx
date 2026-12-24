import type * as React from "react";
import type { PublicSettingsDto } from "@/lib/contracts";
import { cn } from "@/lib/utils";

type ShopContact = PublicSettingsDto["shopContact"];

export function buildWhatsappHref(
  whatsappUrl?: string,
  whatsappNumber?: string,
): string | null {
  const direct = whatsappUrl?.trim();
  if (direct && /^https?:\/\/.+/i.test(direct)) {
    return direct;
  }
  const digits = (whatsappNumber || "").replace(/\D/g, "");
  if (!digits) return null;
  const normalized =
    digits.startsWith("01") && digits.length === 11 ? `88${digits}` : digits;
  return `https://wa.me/${normalized}`;
}

export function WhatsappGlyph({
  className = "size-4",
  circleColor = "#25D366",
}: {
  className?: string;
  circleColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <circle cx="12" cy="12" r="11" fill={circleColor} />
      <path
        d="M12 5.2a6.75 6.75 0 0 0-5.82 10.18L5.3 18.6l3.3-.86A6.75 6.75 0 1 0 12 5.2Zm3.93 9.52c-.16.46-.95.88-1.32.94-.35.05-.79.08-1.27-.08-.3-.1-.67-.22-1.15-.43-2.02-.88-3.34-2.92-3.44-3.06-.1-.13-.82-1.09-.82-2.08 0-.99.52-1.48.7-1.68.18-.2.4-.25.54-.25h.39c.12 0 .29-.05.45.34.16.4.57 1.38.62 1.48.05.1.08.22.02.35-.07.14-.1.22-.2.34-.1.12-.21.26-.3.35-.1.1-.21.21-.09.41.12.2.53.88 1.14 1.42.79.7 1.45.92 1.65 1.02.2.1.32.08.44-.05.12-.14.5-.59.64-.79.13-.2.27-.17.45-.1.18.07 1.17.55 1.37.65.2.1.33.15.38.24.05.08.05.5-.12.96Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function FacebookBrandTile({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className={className}>
      <rect width="36" height="36" rx="8" fill="#1877F2" />
      <path
        d="M20.38 30V19.06h3.67l.55-4.27h-4.22v-2.72c0-1.24.34-2.08 2.12-2.08h2.26V6.17c-.39-.05-1.73-.17-3.29-.17-3.26 0-5.49 1.99-5.49 5.64v3.15h-3.68v4.27h3.68V30h4.4Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function InstagramBrandTile({
  className,
  gradId = "hefly-ig-grad",
}: {
  className?: string;
  gradId?: string;
}) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="35%" stopColor="#DD2A7B" />
          <stop offset="70%" stopColor="#8134AF" />
          <stop offset="100%" stopColor="#515BD4" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="8" fill={`url(#${gradId})`} />
      <rect
        x="8.5"
        y="8.5"
        width="19"
        height="19"
        rx="5.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.2"
      />
      <circle
        cx="18"
        cy="18"
        r="4.3"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.2"
      />
      <circle cx="23.6" cy="12.4" r="1.35" fill="#FFFFFF" />
    </svg>
  );
}

function TikTokBrandTile({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className={className}>
      <rect width="36" height="36" rx="8" fill="#000000" />
      <path
        d="M21.2 8.2c.4 2.1 1.6 3.7 3.7 4.4.7.2 1.4.3 2.1.3v3c-1.7 0-3.3-.5-4.7-1.4v6.3a6.1 6.1 0 1 1-5.3-6.1v3.2a3 3 0 1 0 2.1 2.9V8.2h2.1Z"
        fill="#25F4EE"
        transform="translate(-0.7, -0.5)"
      />
      <path
        d="M21.2 8.2c.4 2.1 1.6 3.7 3.7 4.4.7.2 1.4.3 2.1.3v3c-1.7 0-3.3-.5-4.7-1.4v6.3a6.1 6.1 0 1 1-5.3-6.1v3.2a3 3 0 1 0 2.1 2.9V8.2h2.1Z"
        fill="#FE2C55"
        transform="translate(0.7, 0.5)"
      />
      <path
        d="M21.2 8.2c.4 2.1 1.6 3.7 3.7 4.4.7.2 1.4.3 2.1.3v3c-1.7 0-3.3-.5-4.7-1.4v6.3a6.1 6.1 0 1 1-5.3-6.1v3.2a3 3 0 1 0 2.1 2.9V8.2h2.1Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function YouTubeBrandTile({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className={className}>
      <rect width="36" height="36" rx="8" fill="#FF0000" />
      <path
        d="M27.3 13.7a2.6 2.6 0 0 0-1.8-1.8C23.9 11.4 18 11.4 18 11.4s-5.9 0-7.5.5a2.6 2.6 0 0 0-1.8 1.8c-.4 1.6-.4 4.3-.4 4.3s0 2.7.4 4.3a2.6 2.6 0 0 0 1.8 1.8c1.6.5 7.5.5 7.5.5s5.9 0 7.5-.5a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.3.4-4.3s0-2.7-.4-4.3ZM16 20.9v-5.8l5.1 2.9-5.1 2.9Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function WhatsappBrandTile({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className={className}>
      <rect width="36" height="36" rx="8" fill="#25D366" />
      <path
        d="M18 8.2a9.6 9.6 0 0 0-8.28 14.48l-1.26 4.6 4.7-1.23A9.6 9.6 0 1 0 18 8.2Zm5.6 13.55c-.23.65-1.36 1.25-1.88 1.33-.5.08-1.12.11-1.81-.11-.42-.13-.95-.31-1.63-.61-2.87-1.24-4.75-4.15-4.89-4.34-.15-.2-1.17-1.56-1.17-2.97s.74-2.1 1-2.39c.26-.29.57-.36.76-.36h.55c.18 0 .42-.07.65.49.24.57.81 1.97.88 2.11.07.14.12.31.02.5-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.14.14-.3.3-.13.58.17.29.75 1.25 1.62 2.02 1.12 1 2.06 1.31 2.35 1.45.28.15.45.12.62-.07.17-.19.71-.83.9-1.12.2-.28.39-.24.65-.14.26.1 1.67.79 1.95.93.29.14.48.22.55.34.07.12.07.7-.17 1.35Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function SocialLinks({
  contact,
  variant = "compact",
  className,
}: {
  contact: ShopContact;
  variant?: "compact" | "labeled";
  className?: string;
}) {
  const waHref = buildWhatsappHref(contact.whatsappUrl, contact.whatsappNumber);

  const items = [
    contact.facebookUrl?.trim()
      ? {
          key: "facebook",
          label: "Facebook",
          href: contact.facebookUrl.trim(),
          Icon: FacebookBrandTile,
        }
      : null,
    contact.instagramUrl?.trim()
      ? {
          key: "instagram",
          label: "Instagram",
          href: contact.instagramUrl.trim(),
          Icon: InstagramBrandTile,
        }
      : null,
    contact.tiktokUrl?.trim()
      ? {
          key: "tiktok",
          label: "TikTok",
          href: contact.tiktokUrl.trim(),
          Icon: TikTokBrandTile,
        }
      : null,
    contact.youtubeUrl?.trim()
      ? {
          key: "youtube",
          label: "YouTube",
          href: contact.youtubeUrl.trim(),
          Icon: YouTubeBrandTile,
        }
      : null,
    waHref
      ? {
          key: "whatsapp",
          label: "WhatsApp",
          href: waHref,
          Icon: WhatsappBrandTile,
        }
      : null,
  ].filter(
    (
      item,
    ): item is {
      key: string;
      label: string;
      href: string;
      Icon: ({ className }: { className?: string }) => React.JSX.Element;
    } => item !== null && /^https?:\/\/.+/i.test(item.href),
  );

  if (items.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2.5", className)}>
      {items.map(({ key, label, href, Icon }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className={cn(
            "inline-flex items-center justify-center transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black",
            variant === "compact"
              ? "size-9 rounded-lg"
              : "min-h-11 gap-2.5 rounded-xl border border-black/15 bg-white px-3.5 text-xs font-bold uppercase tracking-wider text-black hover:border-black",
          )}
        >
          <Icon
            className={
              variant === "compact" ? "size-9 rounded-lg" : "size-6 rounded-md shrink-0"
            }
          />
          {variant === "labeled" && <span>{label}</span>}
        </a>
      ))}
    </div>
  );
}
