import { NextRequest, NextResponse } from "next/server";
import { getServerApiBaseUrl } from "@/lib/api";
import {
  ACCESS_COOKIE_NAME,
  applyAuthCookies,
  buildProxyHeaders,
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  refreshCustomerTokens,
  type BackendTokenPair,
} from "@/lib/auth-cookies";

async function fetchProfile(req: NextRequest, accessToken: string) {
  const headers = buildProxyHeaders(req);
  headers.set("Authorization", `Bearer ${accessToken}`);
  return fetch(`${getServerApiBaseUrl()}/api/v1/account/profile`, {
    method: "GET",
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
}

export async function GET(req: NextRequest) {
  const accessToken = req.cookies.get(ACCESS_COOKIE_NAME)?.value;
  const refreshToken = req.cookies.get(REFRESH_COOKIE_NAME)?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  let rotatedTokens: BackendTokenPair | null = null;
  let activeAccess = accessToken;

  try {
    if (activeAccess) {
      const profileRes = await fetchProfile(req, activeAccess);
      if (profileRes.ok) {
        const user = await profileRes.json();
        return NextResponse.json({ user }, { status: 200 });
      }
      if (profileRes.status !== 401) {
        return NextResponse.json({ user: null }, { status: 200 });
      }
    }

    if (refreshToken) {
      rotatedTokens = await refreshCustomerTokens(req, refreshToken);
      if (rotatedTokens) {
        activeAccess = rotatedTokens.accessToken;
        const retryRes = await fetchProfile(req, activeAccess);
        if (retryRes.ok) {
          const user = await retryRes.json();
          const res = NextResponse.json({ user }, { status: 200 });
          applyAuthCookies(res, rotatedTokens);
          return res;
        }
      }
    }

    const res = NextResponse.json({ user: null }, { status: 200 });
    clearAuthCookies(res);
    return res;
  } catch {
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
