import { NextRequest, NextResponse } from "next/server";
import {
  applyAuthCookies,
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  refreshCustomerTokens,
} from "@/lib/auth-cookies";

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get(REFRESH_COOKIE_NAME)?.value;
  if (!refreshToken) {
    const res = NextResponse.json(
      { statusCode: 401, message: "Session expired" },
      { status: 401 },
    );
    clearAuthCookies(res);
    return res;
  }

  const rotated = await refreshCustomerTokens(req, refreshToken);
  if (!rotated) {
    const res = NextResponse.json(
      { statusCode: 401, message: "Session expired" },
      { status: 401 },
    );
    clearAuthCookies(res);
    return res;
  }

  const res = NextResponse.json({ ok: true }, { status: 200 });
  applyAuthCookies(res, rotated);
  return res;
}
