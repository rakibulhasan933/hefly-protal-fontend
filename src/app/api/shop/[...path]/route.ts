import { NextRequest, NextResponse } from "next/server";
import { getServerApiBaseUrl } from "@/lib/api";

const ALLOWED_GET_PATTERNS = [
  /^search\/suggest$/,
  /^orders\/track$/,
  /^auth\/form-token$/,
  /^products\/[^/]+\/reviews$/,
];

const ALLOWED_POST_PATTERNS = [
  /^orders$/,
  /^coupons\/validate$/,
  /^products\/[^/]+\/reviews$/,
];

function isAllowedRoute(method: string, joinedPath: string): boolean {
  if (method === "GET") {
    return ALLOWED_GET_PATTERNS.some((re) => re.test(joinedPath));
  }
  if (method === "POST") {
    return ALLOWED_POST_PATTERNS.some((re) => re.test(joinedPath));
  }
  return false;
}

function extractClientIp(req: NextRequest): string | null {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return null;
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

  const forwardHeaders = new Headers();
  forwardHeaders.set("Content-Type", "application/json");

  const idempotencyKey = req.headers.get("idempotency-key");
  if (idempotencyKey) {
    forwardHeaders.set("idempotency-key", idempotencyKey);
  }

  const authorization = req.headers.get("authorization");
  if (authorization) {
    forwardHeaders.set("authorization", authorization);
  }

  const clientIp = extractClientIp(req);
  const proxySecret = process.env.SHOP_PROXY_SHARED_SECRET;
  if (clientIp) {
    forwardHeaders.set("x-hefly-client-ip", clientIp);
  }
  if (proxySecret) {
    forwardHeaders.set("x-hefly-proxy-secret", proxySecret);
  }

  try {
    const bodyText = req.method === "POST" ? await req.text() : undefined;
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers: forwardHeaders,
      body: bodyText,
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    const responseHeaders = new Headers();
    responseHeaders.set(
      "Content-Type",
      upstream.headers.get("content-type") || "application/json",
    );
    const retryAfter = upstream.headers.get("retry-after");
    if (retryAfter) {
      responseHeaders.set("Retry-After", retryAfter);
    }

    const payload = await upstream.text();
    return new NextResponse(payload, {
      status: upstream.status,
      headers: responseHeaders,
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
