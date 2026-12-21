import type { NextRequest, NextResponse } from "next/server";
import { getServerApiBaseUrl } from "@/lib/api";

export const ACCESS_COOKIE_NAME = "hefly_cust_access";
export const REFRESH_COOKIE_NAME = "hefly_cust_refresh";

export interface BackendTokenPair {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
}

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

export function applyAuthCookies(
  res: NextResponse,
  tokens: BackendTokenPair,
): void {
  const isProd = process.env.NODE_ENV === "production";
  res.cookies.set(ACCESS_COOKIE_NAME, tokens.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: tokens.expiresInSeconds || 900,
  });
  res.cookies.set(REFRESH_COOKIE_NAME, tokens.refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
}

export function clearAuthCookies(res: NextResponse): void {
  const isProd = process.env.NODE_ENV === "production";
  res.cookies.set(ACCESS_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 0,
  });
  res.cookies.set(REFRESH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 0,
  });
}

export async function refreshCustomerTokens(
  req: NextRequest,
  refreshToken: string,
): Promise<BackendTokenPair | null> {
  try {
    const baseUrl = getServerApiBaseUrl();
    const res = await fetch(`${baseUrl}/api/v1/auth/refresh`, {
      method: "POST",
      headers: buildProxyHeaders(req),
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<BackendTokenPair>;
    if (!data.accessToken || !data.refreshToken) return null;
    return {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      expiresInSeconds: data.expiresInSeconds ?? 900,
    };
  } catch {
    return null;
  }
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
