import { NextRequest, NextResponse } from "next/server";
import { getServerApiBaseUrl } from "@/lib/api";
import {
  buildProxyHeaders,
  buildResponseHeaders,
} from "@/lib/auth-cookies";

const ALLOWED_GET_PATTERNS = [
  /^search\/suggest$/,
  /^orders\/track$/,
  /^orders\/receipt$/,
  /^abuse\/checkout-token$/,
  /^auth\/form-token$/,
  /^products\/[^/]+$/,
  /^products\/[^/]+\/reviews$/,
  /^ai\/recommendations$/,
];

const ALLOWED_POST_PATTERNS = [
  /^orders$/,
  /^coupons\/validate$/,
  /^ai\/chat$/,
  /^marketing\/events$/,
  /^cart\/capture-lead$/,
];

function isAllowedRoute(method: string, joinedPath: string): boolean {
  if (method === "GET") return ALLOWED_GET_PATTERNS.some((r) => r.test(joinedPath));
  if (method === "POST") return ALLOWED_POST_PATTERNS.some((r) => r.test(joinedPath));
  return false;
}

async function forwardRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const joinedPath = path.join("/");

  if (!isAllowedRoute(req.method, joinedPath)) {
    return NextResponse.json(
      { statusCode: 404, message: "Endpoint not available" },
      { status: 404 },
    );
  }

  const baseUrl = getServerApiBaseUrl();
  const targetUrl = `${baseUrl}/api/v1/${joinedPath}${req.nextUrl.search}`;

  const bodyText = req.method === "POST" ? await req.text() : undefined;

  const headers = buildProxyHeaders(req);
  const idempotencyKey = req.headers.get("idempotency-key");
  if (idempotencyKey) headers.set("idempotency-key", idempotencyKey);

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: bodyText,
      cache: "no-store",
      signal: AbortSignal.timeout(16_000),
    });

    const payload = await upstream.text();
    return new NextResponse(payload, {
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

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  return forwardRequest(req, context);
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  return forwardRequest(req, context);
}
