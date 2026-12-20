"use client";

import type { CampaignSourceDto } from "@/lib/contracts";

const CAMPAIGN_STORAGE_KEY = "hefly_campaign_source_v1";

const TRACKED_PARAMS = [
  ["utm_source", "utmSource"],
  ["utm_medium", "utmMedium"],
  ["utm_campaign", "utmCampaign"],
  ["utm_term", "utmTerm"],
  ["utm_content", "utmContent"],
  ["fbclid", "fbclid"],
  ["gclid", "gclid"],
] as const;

export function captureCampaignSource(): void {
  if (typeof window === "undefined") return;

  try {
    const url = new URL(window.location.href);
    const existingRaw = window.sessionStorage.getItem(CAMPAIGN_STORAGE_KEY);
    const existing: CampaignSourceDto = existingRaw
      ? (JSON.parse(existingRaw) as CampaignSourceDto)
      : {};

    let updated = false;
    const next: CampaignSourceDto = { ...existing };

    for (const [queryKey, dtoKey] of TRACKED_PARAMS) {
      const val = url.searchParams.get(queryKey)?.trim();
      if (val && !next[dtoKey]) {
        next[dtoKey] = val.slice(0, dtoKey === "fbclid" || dtoKey === "gclid" ? 255 : 120);
        updated = true;
      }
    }

    if (!next.referrer && document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin !== window.location.origin) {
          next.referrer = document.referrer.slice(0, 500);
          updated = true;
        }
      } catch {
        // Ignore malformed referrer
      }
    }

    if (updated) {
      window.sessionStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage errors (private mode / blocked storage)
  }
}

export function readCampaignSource(): CampaignSourceDto | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.sessionStorage.getItem(CAMPAIGN_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as CampaignSourceDto;
    if (Object.keys(parsed).length === 0) return undefined;
    return parsed;
  } catch {
    return undefined;
  }
}
