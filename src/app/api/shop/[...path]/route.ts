import { NextRequest, NextResponse } from "next/server";
import { getServerApiBaseUrl } from "@/lib/api";
import {
  ACCESS_COOKIE_NAME,
  applyAuthCookies,
  buildProxyHeaders,
  buildResponseHeaders,
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  refreshCustomerTokens,
  type BackendTokenPair,
} from "@/lib/auth-cookies";

const ALLOWED_GET_PATTERNS = [
  /^search\/suggest$/,
  /^orders\/track$/,
  /^auth\/form-token$/,
  /^products\/[^/]+\/reviews$/,
  /^ai\/recommendations$/,
  /^account\/profile$/,
  /^account\/addresses$/,
  /^account\/orders$/,
  /^account\/orders\/[^/]+$/,
  /^account\/wishlist$/,
  /^account\/returns$/,
  /^cart$/,
];

const ALLOWED_POST_PATTERNS = [
  /^orders$/,
  /^coupons\/validate$/,
  /^products\/[^/]+\/reviews$/,
  /^ai\/chat$/,
  /^marketing\/events$/,
  /^cart\/capture-lead$/,
  /^account\/addresses$/,
  /^account\/orders\/[^/]+\/reorder$/,
  /^account\/wishlist$/,
  /^account\/returns$/,
  /^cart\/items$/,
  /^cart\/merge$/,
];

const ALLOWED_PATCH_PATTERNS = [
  /^account\/profile$/,
  /^account\/addresses\/[^/]+$/,
  /^cart\/items\/[^/]+$/,
];

const ALLOWED_DELETE_PATTERNS = [
  /^account\/addresses\/[^/]+$/,
  /^account\/wishlist\/[^/]+$/,
  /^cart$/,
  /^cart\/items\/[^/]+$/,
];

function isAllowedRoute(method: string, joinedPath: string): boolean {
  if (method === "GET") return ALLOWED_GET_PATTERNS.some((r) => r.test(joinedPath));
  if (method === "POST") return ALLOWED_POST_PATTERNS.some((r) => r.test(joinedPath));
  if (method === "PATCH") return ALLOWED_PATCH_PATTERNS.some((r) => r.test(joinedPath));
  if (method === "DELETE") return ALLOWED_DELETE_PATTERNS.some((r) => r.test(joinedPath));
  return false;
}

function requiresCustomerAuth(method: string, joinedPath: string): boolean {
  if (joinedPath.startsWith("account/") || joinedPath === "cart" || joinedPath.startsWith("cart/")) {
    return true;
  }
  if (method === "POST" && /^products\/[^/]+\/reviews$/.test(joinedPath)) {
    return true;
  }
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

  const bodyText =
    req.method === "POST" || req.method === "PATCH"
      ? await req.text()
      : undefined;

  let accessToken = req.cookies.get(ACCESS_COOKIE_NAME)?.value;
  const refreshToken = req.cookies.get(REFRESH_COOKIE_NAME)?.value;
  let rotatedTokens: BackendTokenPair | null = null;

  if (!accessToken && refreshToken) {
    rotatedTokens = await refreshCustomerTokens(req, refreshToken);
    if (rotatedTokens) {
      accessToken = rotatedTokens.accessToken;
    }
  }

  if (requiresCustomerAuth(req.method, joinedPath) && !accessToken) {
    return NextResponse.json(
      {
        statusCode: 401,
        message: "Please sign in to your account to continue.",
        code: "UNAUTHORIZED",
      },
      { status: 401 },
    );
  }

  const doFetch = async (token?: string) => {
    const headers = buildProxyHeaders(req);
    const idempotencyKey = req.headers.get("idempotency-key");
    if (idempotencyKey) headers.set("idempotency-key", idempotencyKey);
    if (token) headers.set("Authorization", `Bearer ${token}`);

    return fetch(targetUrl, {
      method: req.method,
      headers,
      body: bodyText,
      cache: "no-store",
      signal: AbortSignal.timeout(16_000),
    });
  };

  try {
    let upstream = await doFetch(accessToken);

    if (upstream.status === 401 && refreshToken && !rotatedTokens) {
      rotatedTokens = await refreshCustomerTokens(req, refreshToken);
      if (rotatedTokens) {
        accessToken = rotatedTokens.accessToken;
        upstream = await doFetch(accessToken);
      }
    }

    const payload = await upstream.text();
    const res = new NextResponse(payload, {
      status: upstream.status,
      headers: buildResponseHeaders(upstream),
    });

    if (rotatedTokens) {
      applyAuthCookies(res, rotatedTokens);
    } else if (upstream.status === 401 && requiresCustomerAuth(req.method, joinedPath)) {
      clearAuthCookies(res);
    }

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

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  return forwardRequest(req, context);
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  return forwardRequest(req, context);
}
