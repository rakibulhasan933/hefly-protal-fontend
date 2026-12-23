import { MessageCircle } from "lucide-react";
import { buildWhatsappHref } from "@/components/layout/social-links";

export function WhatsappFab({
  whatsappNumber,
  whatsappUrl,
}: {
  whatsappNumber: string;
  whatsappUrl?: string;
}) {
  const baseHref = buildWhatsappHref(whatsappUrl, whatsappNumber);
  if (!baseHref) return null;

  const href = baseHref.includes("?")
    ? baseHref
    : `${baseHref}?text=${encodeURIComponent(
        "Hello HeFly, I would like to ask about a product.",
      )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-4 bottom-20 z-30 inline-flex h-12 items-center gap-2 border border-primary bg-primary px-4 text-xs font-bold uppercase tracking-wider text-primary-foreground transition-colors hover:bg-primary/90 md:bottom-6"
    >
      <MessageCircle className="size-4" strokeWidth={1.9} />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
