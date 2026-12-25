"use client";

import Script from "next/script";
import * as React from "react";
import type { PublicSettingsDto } from "@/lib/contracts";
import { ensureMetaCookies } from "@/lib/tracking";

const GTM_ID_REGEX = /^GTM-[A-Z0-9]+$/i;
const GA4_ID_REGEX = /^G-[A-Z0-9]+$/i;
const PIXEL_ID_REGEX = /^\d{5,25}$/;

export function TrackingScripts({
  tracking,
}: {
  tracking: PublicSettingsDto["tracking"];
}) {
  const [activated, setActivated] = React.useState(false);

  const gtmId = GTM_ID_REGEX.test(tracking.gtmContainerId)
    ? tracking.gtmContainerId.trim()
    : "";
  const pixelId = PIXEL_ID_REGEX.test(tracking.metaPixelId)
    ? tracking.metaPixelId.trim()
    : "";
  const ga4Id = GA4_ID_REGEX.test(tracking.ga4MeasurementId)
    ? tracking.ga4MeasurementId.trim()
    : "";

  const hasScripts = Boolean(gtmId || pixelId || ga4Id);

  React.useEffect(() => {
    if (!hasScripts) return;

    let done = false;
    const activate = () => {
      if (done) return;
      done = true;
      ensureMetaCookies();
      setActivated(true);
    };

    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "touchstart",
      "scroll",
    ];
    for (const ev of events) {
      window.addEventListener(ev, activate, { passive: true, once: true });
    }

    // Fallback after initial load & idle so Lighthouse TBT remains unblocked
    const timer = window.setTimeout(activate, 8000);

    return () => {
      window.clearTimeout(timer);
      for (const ev of events) {
        window.removeEventListener(ev, activate);
      }
    };
  }, [hasScripts]);

  if (!activated || !hasScripts) return null;

  // When GTM is active, GTM manages Meta Pixel / GA4 tags to avoid double-firing
  const loadDirectPixel = Boolean(!gtmId && pixelId);
  const loadDirectGa4 = Boolean(!gtmId && ga4Id);

  return (
    <>
      {gtmId && (
        <Script id="hefly-gtm" strategy="lazyOnload">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;
f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`}
        </Script>
      )}

      {loadDirectGa4 && (
        <>
          <Script
            id="hefly-ga4-src"
            strategy="lazyOnload"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
          />
          <Script id="hefly-ga4-init" strategy="lazyOnload">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(ga4Id)});`}
          </Script>
        </>
      )}

      {loadDirectPixel && (
        <Script id="hefly-meta-pixel" strategy="lazyOnload">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(pixelId)});fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
