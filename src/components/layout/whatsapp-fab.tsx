import {
  buildWhatsappHref,
  WhatsappGlyph,
} from "@/components/layout/social-links";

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
      className="no-print fixed right-4 bottom-20 z-30 inline-flex h-12 items-center gap-2 rounded-full border-[1.5px] border-black bg-black px-4 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black md:bottom-6"
    >
      <WhatsappGlyph className="size-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
