import { NextRequest, NextResponse } from "next/server";
import { getServerApiBaseUrl } from "@/lib/api";
import {
  applyAuthCookies,
  buildProxyHeaders,
  buildResponseHeaders,
  type BackendTokenPair,
} from "@/lib/auth-cookies";

export async function POST(req: NextRequest) {
  try {
    const bodyText = await req.text();
    const upstream = await fetch(
      `${getServerApiBaseUrl()}/api/v1/auth/verify-email`,
      {
        method: "POST",
        headers: buildProxyHeaders(req),
        body: bodyText,
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );

    const raw = await upstream.text();
    if (!upstream.ok) {
      return new NextResponse(raw, {
        status: upstream.status,
        headers: buildResponseHeaders(upstream),
      });
    }

    const parsed = JSON.parse(raw) as BackendTokenPair & { user: unknown };
    const res = NextResponse.json({ user: parsed.user }, { status: 200 });
    applyAuthCookies(res, parsed);
    return res;
  } catch {
    return NextResponse.json(
      {
        statusCode: 503,
        message: "Shop API is temporarily unavailable. Please try again.",
        code: "BACKEND_UNREACHABLE",
      },
      { status: 503 },
    );
  }
}
