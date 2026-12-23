import type { NextRequest } from "next/server";

export function extractClientIp(req: NextRequest): string | null {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return null;
}

export function buildProxyHeaders(req: NextRequest): Headers {
  const headers = new Headers();
  headers.set("Content-Type", "application/json");
  const clientIp = extractClientIp(req);
  const proxySecret = process.env.SHOP_PROXY_SHARED_SECRET;
  if (clientIp) headers.set("x-hefly-client-ip", clientIp);
  if (proxySecret) headers.set("x-hefly-proxy-secret", proxySecret);
  return headers;
}

export function buildResponseHeaders(upstream: Response): Headers {
  const headers = new Headers();
  headers.set(
    "Content-Type",
    upstream.headers.get("content-type") || "application/json",
  );
  const retryAfter = upstream.headers.get("retry-after");
  if (retryAfter) {
    headers.set("Retry-After", retryAfter);
  }
  return headers;
}
