import { MessageCircle } from "lucide-react";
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

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="20" height="20" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="5" width="20" height="14" />
      <polygon points="10 9 16 12 10 15 10 9" />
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
          Icon: FacebookIcon,
        }
      : null,
    contact.instagramUrl?.trim()
      ? {
          key: "instagram",
          label: "Instagram",
          href: contact.instagramUrl.trim(),
          Icon: InstagramIcon,
        }
      : null,
    contact.tiktokUrl?.trim()
      ? {
          key: "tiktok",
          label: "TikTok",
          href: contact.tiktokUrl.trim(),
          Icon: TikTokIcon,
        }
      : null,
    contact.youtubeUrl?.trim()
      ? {
          key: "youtube",
          label: "YouTube",
          href: contact.youtubeUrl.trim(),
          Icon: YouTubeIcon,
        }
      : null,
    waHref
      ? {
          key: "whatsapp",
          label: "WhatsApp",
          href: waHref,
          Icon: ({ className: c }: { className?: string }) => (
            <MessageCircle className={c} strokeWidth={1.8} />
          ),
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
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {items.map(({ key, label, href, Icon }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className={cn(
            "inline-flex items-center justify-center border border-border bg-white text-foreground transition-colors hover:border-black hover:bg-black hover:text-white",
            variant === "compact"
              ? "size-10"
              : "min-h-11 gap-2 px-3.5 text-xs font-bold uppercase tracking-wider",
          )}
        >
          <Icon className="size-4 shrink-0" />
          {variant === "labeled" && <span>{label}</span>}
        </a>
      ))}
    </div>
  );
}
