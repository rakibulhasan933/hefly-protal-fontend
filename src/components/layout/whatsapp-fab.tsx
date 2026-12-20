import { MessageCircle } from "lucide-react";

function toWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("01") && digits.length === 11) {
    return `88${digits}`;
  }
  return digits;
}

export function WhatsappFab({ whatsappNumber }: { whatsappNumber: string }) {
  const clean = toWhatsappDigits(whatsappNumber);
  if (!clean) return null;

  const href = `https://wa.me/${clean}?text=${encodeURIComponent(
    "Hello Hefly, I would like to ask about a product.",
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
