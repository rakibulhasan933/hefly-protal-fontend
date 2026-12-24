"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Loader2, Send, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShopApiError, shopProxyFetch } from "@/lib/api";
import {
  formatBdtPaisa,
  type AiChatResponseDto,
  type ProductCardDto,
} from "@/lib/contracts";
import { cn } from "@/lib/utils";

type ChatEntry = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: ProductCardDto[];
};

const QUICK_PROMPTS = [
  "Best sellers",
  "Delivery & COD info",
  "Jackets in stock",
  "Size guide",
] as const;

const WELCOME_MESSAGE: ChatEntry = {
  id: "welcome",
  role: "assistant",
  content:
    "Welcome to Hefly. Ask about available sizes, fabrics, delivery charges, or in-stock pieces.",
};

export function AiAssistant({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatEntry[]>([WELCOME_MESSAGE]);
  const [input, setInput] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const msgSeqRef = React.useRef(0);

  const currentProductSlug = React.useMemo(() => {
    if (!pathname.startsWith("/product/")) return undefined;
    const raw = pathname.slice("/product/".length).split("/")[0];
    return raw ? decodeURIComponent(raw) : undefined;
  }, [pathname]);

  React.useEffect(() => {
    if (!open) return;
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, open]);

  if (!enabled) return null;

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    msgSeqRef.current += 1;
    const userEntry: ChatEntry = {
      id: `u-${msgSeqRef.current}`,
      role: "user",
      content: trimmed,
    };

    const historyPayload = messages
      .filter((m) => m.id !== "welcome")
      .slice(-6)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    setMessages((prev) => [...prev, userEntry]);
    setInput("");
    setSending(true);

    try {
      const res = await shopProxyFetch<AiChatResponseDto>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          currentProductSlug,
        }),
      });

      msgSeqRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${msgSeqRef.current}`,
          role: "assistant",
          content: res.reply,
          products: res.products,
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof ShopApiError
          ? err.message
          : "Too many attempts. Please try again in a few minutes.";
      toast.error(msg);
      msgSeqRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${msgSeqRef.current}`,
          role: "assistant",
          content: msg,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close AI shopping assistant" : "Open AI shopping assistant"}
        aria-expanded={open}
        className="no-print fixed left-4 bottom-20 z-30 inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-black bg-black px-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition-colors hover:bg-white hover:text-black sm:px-4 md:bottom-6"
      >
        <Sparkles className="size-4 shrink-0" strokeWidth={1.9} />
        <span className="hidden sm:inline">AI Help</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Hefly AI shopping assistant"
          className="no-print fixed left-3 right-3 bottom-34 z-50 flex max-h-[min(70vh,520px)] flex-col overflow-hidden rounded-2xl border border-black/20 bg-white shadow-2xl ring-1 ring-inset ring-white sm:left-4 sm:right-auto sm:w-[390px] md:bottom-20"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-black/15 bg-[#cde3fe]/60 px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-black text-xs font-extrabold uppercase text-white">
                AI
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold uppercase tracking-wider">
                  Hefly Assistant
                </p>
                <p className="text-[11px] font-semibold text-success">
                  Online · Live catalog &amp; stock
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="min-h-11 min-w-11"
              aria-label="Close AI shopping assistant"
              onClick={() => setOpen(false)}
            >
              <X className="size-4" strokeWidth={1.9} />
            </Button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-[220px]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex flex-col gap-2",
                  msg.role === "user" ? "items-end" : "items-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[88%] rounded-xl px-3 py-2 text-xs leading-relaxed",
                    msg.role === "user"
                      ? "bg-black font-medium text-white"
                      : "border border-black/15 bg-[#cde3fe]/35 text-black",
                  )}
                >
                  {msg.content}
                </div>

                {msg.products && msg.products.length > 0 && (
                  <div className="w-full space-y-1.5">
                    {msg.products.map((prod) => (
                      <Link
                        key={prod.id}
                        href={`/product/${prod.slug}`}
                        prefetch={false}
                        onClick={() => setOpen(false)}
                        className="flex min-h-14 items-center gap-2.5 rounded-xl border border-black/15 bg-white p-2 transition-colors hover:border-black"
                      >
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
                          {prod.primaryImageUrl ? (
                            <Image
                              src={prod.primaryImageUrl}
                              alt={prod.primaryImageAlt || prod.name}
                              fill
                              quality={75}
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-foreground">
                            {prod.name}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                            <span className="font-extrabold text-foreground">
                              {formatBdtPaisa(prod.basePrice)}
                            </span>
                            {prod.discountPercent > 0 && (
                              <span className="font-bold text-destructive">
                                -{prod.discountPercent}%
                              </span>
                            )}
                            <span className="text-muted-foreground">
                              {prod.inStock ? "In Stock" : "Out of Stock"}
                            </span>
                          </div>
                        </div>
                        <ArrowRight
                          className="size-4 shrink-0 text-muted-foreground"
                          strokeWidth={1.9}
                        />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="inline-flex items-center gap-2 border border-border bg-background/40 px-3 py-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
                <span>Checking catalog...</span>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="flex flex-wrap gap-1.5 border-t border-black/10 bg-white px-3 pt-2.5 pb-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={sending}
                onClick={() => void sendMessage(prompt)}
                className="min-h-8 rounded-full border border-black/15 bg-[#cde3fe]/30 px-2.5 text-[11px] font-bold text-black transition-colors hover:border-black hover:bg-black hover:text-white disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-border bg-white p-2.5"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about sizes, stock, delivery..."
              aria-label="Ask the AI shopping assistant"
              maxLength={500}
              disabled={sending}
              className="flex-1 min-h-11"
            />
            <Button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="min-h-11 min-w-11 px-3"
            >
              {sending ? (
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />
              ) : (
                <Send className="size-4" strokeWidth={1.9} />
              )}
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
