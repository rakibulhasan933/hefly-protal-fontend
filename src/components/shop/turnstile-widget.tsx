"use client";

import * as React from "react";
import Script from "next/script";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

export interface TurnstileWidgetHandle {
  reset: () => void;
}

export const TurnstileWidget = React.forwardRef<
  TurnstileWidgetHandle,
  {
    enabled: boolean;
    onToken: (token: string) => void;
    onError?: () => void;
  }
>(function TurnstileWidget({ enabled, onToken, onError }, ref) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
  const active = Boolean(enabled && siteKey);

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const widgetIdRef = React.useRef<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = React.useState(false);

  const renderWidget = React.useCallback(() => {
    if (!active || !containerRef.current || !window.turnstile) return;
    if (widgetIdRef.current) return;
    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      theme: "light",
      callback: (token) => onToken(token),
      "expired-callback": () => onToken(""),
      "error-callback": () => {
        onToken("");
        onError?.();
      },
    });
  }, [active, siteKey, onToken, onError]);

  React.useEffect(() => {
    if (!active) return;
    if (typeof window !== "undefined" && window.turnstile) {
      renderWidget();
    } else if (scriptLoaded) {
      renderWidget();
    }
  }, [active, scriptLoaded, renderWidget]);

  React.useEffect(() => {
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore unmount cleanup errors
        }
        widgetIdRef.current = null;
      }
    };
  }, []);

  React.useImperativeHandle(
    ref,
    () => ({
      reset: () => {
        onToken("");
        if (widgetIdRef.current && window.turnstile) {
          try {
            window.turnstile.reset(widgetIdRef.current);
          } catch {
            // Ignore reset errors
          }
        }
      },
    }),
    [onToken],
  );

  if (!active) return null;

  return (
    <div className="space-y-1.5">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />
      <div ref={containerRef} />
    </div>
  );
});
