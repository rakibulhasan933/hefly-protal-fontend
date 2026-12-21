import { NextRequest, NextResponse } from "next/server";
import { getServerApiBaseUrl } from "@/lib/api";
import {
  ACCESS_COOKIE_NAME,
  buildProxyHeaders,
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
} from "@/lib/auth-cookies";

export async function POST(req: NextRequest) {
  const accessToken = req.cookies.get(ACCESS_COOKIE_NAME)?.value;
  const refreshToken = req.cookies.get(REFRESH_COOKIE_NAME)?.value;

  if (accessToken) {
    try {
      const headers = buildProxyHeaders(req);
      headers.set("Authorization", `Bearer ${accessToken}`);
      await fetch(`${getServerApiBaseUrl()}/api/v1/auth/logout`, {
        method: "POST",
        headers,
        body: JSON.stringify(refreshToken ? { refreshToken } : {}),
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      // Clear local cookies regardless of backend reachability
    }
  }

  const res = NextResponse.json({ ok: true }, { status: 200 });
  clearAuthCookies(res);
  return res;
}
