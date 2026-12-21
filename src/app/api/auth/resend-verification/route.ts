import { NextRequest, NextResponse } from "next/server";
import { getServerApiBaseUrl } from "@/lib/api";
import { buildProxyHeaders, buildResponseHeaders } from "@/lib/auth-cookies";

export async function POST(req: NextRequest) {
  try {
    const bodyText = await req.text();
    const upstream = await fetch(
      `${getServerApiBaseUrl()}/api/v1/auth/resend-verification`,
      {
        method: "POST",
        headers: buildProxyHeaders(req),
        body: bodyText,
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );
    const raw = await upstream.text();
    return new NextResponse(raw, {
      status: upstream.status,
      headers: buildResponseHeaders(upstream),
    });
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
