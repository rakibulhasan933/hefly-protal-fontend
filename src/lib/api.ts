import {
  HOMEPAGE_SECTION_KEYS,
  SHOP_SORT_OPTIONS,
  type AiRecommendationsResponseDto,
  type CategoryPublicDto,
  type HomeContentDto,
  type PaginatedProductsResponseDto,
  type ProductCardDto,
  type ProductDetailDto,
  type ProductReviewsResponseDto,
  type PublicSettingsDto,
  type ShopSortOption,
} from "@/lib/contracts";

export class ShopApiError extends Error {
  readonly statusCode: number;
  readonly code?: string;
  readonly retryAfterSeconds?: number;

  constructor(params: {
    statusCode: number;
    message: string;
    code?: string;
    retryAfterSeconds?: number;
  }) {
    super(params.message);
    this.name = "ShopApiError";
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.retryAfterSeconds = params.retryAfterSeconds;
  }
}

export function formatBrandWordmark(rawName?: string | null): string {
  const trimmed = rawName?.trim();
  if (!trimmed || trimmed.toLowerCase() === "hefly") {
    return "HeFly";
  }
  return trimmed;
}

export function getServerApiBaseUrl(): string {
  const raw =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:3000";
  return raw.replace(/\/+$/, "");
}

export const SHOP_REVALIDATE_SECONDS = 600;

export const DEFAULT_PUBLIC_SETTINGS: PublicSettingsDto = {
  deliveryCharges: {
    insideDhakaPaisa: 6000,
    outsideDhakaPaisa: 12000,
    freeDeliveryThresholdPaisa: null,
  },
  paymentMethods: {
    codEnabled: true,
    bkashManualEnabled: true,
    onlineEnabled: false,
    bkashNumber: "",
    bkashInstructions: "Send Money via bKash and enter the Transaction ID.",
  },
  shopContact: {
    brandName: "HeFly",
    hotline: "+8809612-345678",
    whatsappNumber: "+8801700000000",
    email: "support@hefly.shop",
    address: "House 12, Road 11, Banani, Dhaka 1213, Bangladesh",
    businessHours: "Daily, 10:00 AM – 10:00 PM",
    facebookUrl: "https://facebook.com/heflybd",
    instagramUrl: "https://instagram.com/heflybd",
    tiktokUrl: "https://tiktok.com/@heflybd",
    youtubeUrl: "https://youtube.com/@heflybd",
    whatsappUrl: "https://wa.me/8801700000000",
    mapEnabled: false,
    mapTitle: "Visit HeFly",
    mapAddressLabel: "",
    mapEmbedUrl: null,
    mapDirectionsUrl: null,
  },
  turnstileEnabled: false,
  aiAssistantEnabled: true,
  brand: {
    siteName: "HeFly",
    siteTagline: "Everyday Menswear Built Right.",
    headerLogoUrl: null,
    footerLogoUrl: null,
    faviconUrl: null,
    ogImageUrl: null,
    announcementText: "",
  },
  tracking: {
    gtmContainerId: "",
    metaPixelId: "",
    ga4MeasurementId: "",
    googleSiteVerification: "",
  },
};

export function getFallbackHomeContent(): HomeContentDto {
  return {
    banners: [],
    sections: HOMEPAGE_SECTION_KEYS.map((key, idx) => ({
      key,
      sortOrder: idx + 1,
      isActive: true,
      config: {},
    })),
    categories: [],
    newArrivals: [],
    bestSellers: [],
    hotDeals: [],
    voices: [],
  };
}

async function serverFetchJson<T>(
  path: string,
  options?: { revalidate?: number | false },
): Promise<T | null> {
  const base = getServerApiBaseUrl();
  // const url = `${base}/api/v1${path.startsWith("/") ? path : `/${path}`}`;
  const url = `https://api.hefly.shop/api/v1${path.startsWith("/") ? path : `/${path}`}`;

  try {
    const res = await fetch(url, {
      ...(options?.revalidate === false
        ? { cache: "no-store" as const }
        : { next: { revalidate: options?.revalidate ?? 60 } }),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return null;
    }
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchPublicSettings(options?: {
  revalidate?: number | false;
}): Promise<PublicSettingsDto> {
  const data = await serverFetchJson<PublicSettingsDto>("/settings/public", {
    revalidate: options?.revalidate ?? SHOP_REVALIDATE_SECONDS,
    // This is a public settings endpoint, so we can cache it for 10 minutes.
  });
  return data ?? DEFAULT_PUBLIC_SETTINGS;
}

export async function fetchHomeContent(): Promise<HomeContentDto> {
  const data = await serverFetchJson<HomeContentDto>("/content/home", {
    revalidate: 60,
  });
  return data ?? getFallbackHomeContent();
}

export async function fetchPublicCategories(): Promise<CategoryPublicDto[]> {
  const data = await serverFetchJson<CategoryPublicDto[]>("/categories", {
    revalidate: SHOP_REVALIDATE_SECONDS,
  });
  return data ?? [];
}

/**
 * A cached slice of the whole catalogue so the shop page can filter, sort and
 * paginate in the browser instead of waiting on the backend for every click.
 */
export interface ShopCatalog {
  products: ProductCardDto[];
  sortOrderIds: Record<ShopSortOption, string[]>;
  categorySlugsByProductId: Record<string, string[]>;
  /** False when the catalogue is too large (or partially unreachable) to snapshot. */
  complete: boolean;
}

const CATALOG_PAGE_LIMIT = 48;
const CATALOG_MAX_PRODUCTS = 480;

async function fetchCatalogPage(
  params: URLSearchParams,
): Promise<PaginatedProductsResponseDto | null> {
  return serverFetchJson<PaginatedProductsResponseDto>(
    `/products?${params.toString()}`,
    { revalidate: SHOP_REVALIDATE_SECONDS },
  );
}

async function fetchAllProductsForQuery(base: Record<string, string>): Promise<{
  items: ProductCardDto[];
  complete: boolean;
}> {
  const firstParams = new URLSearchParams({
    ...base,
    limit: String(CATALOG_PAGE_LIMIT),
  });
  const first = await fetchCatalogPage(firstParams);
  if (!first) return { items: [], complete: false };

  const total = first.meta.total;
  if (total > CATALOG_MAX_PRODUCTS) {
    return { items: first.items, complete: false };
  }

  const pageCount = Math.min(
    first.meta.totalPages,
    Math.ceil(CATALOG_MAX_PRODUCTS / CATALOG_PAGE_LIMIT),
  );
  if (pageCount <= 1) {
    return { items: first.items, complete: first.items.length >= total };
  }

  const rest = await Promise.all(
    Array.from({ length: pageCount - 1 }, (_, idx) => {
      const params = new URLSearchParams(firstParams);
      params.set("page", String(idx + 2));
      return fetchCatalogPage(params);
    }),
  );
  const items = [first, ...rest].flatMap((page) => page?.items ?? []);
  return { items, complete: items.length >= total };
}

export async function fetchShopCatalog(): Promise<ShopCatalog> {
  const [categories, newest, bestSelling, topRated, biggestDiscount] =
    await Promise.all([
      fetchPublicCategories(),
      fetchAllProductsForQuery({ sort: "newest" }),
      fetchAllProductsForQuery({ sort: "best_selling" }),
      fetchAllProductsForQuery({ sort: "top_rated" }),
      fetchAllProductsForQuery({ sort: "biggest_discount" }),
    ]);

  const categoryResults = await Promise.all(
    categories.map(async (category) => ({
      slug: category.slug,
      result: await fetchAllProductsForQuery({
        sort: "newest",
        category: category.slug,
      }),
    })),
  );

  const categorySlugsByProductId: Record<string, string[]> = {};
  for (const { slug, result } of categoryResults) {
    for (const product of result.items) {
      (categorySlugsByProductId[product.id] ??= []).push(slug);
    }
  }

  return {
    products: newest.items,
    sortOrderIds: {
      newest: newest.items.map((product) => product.id),
      best_selling: bestSelling.items.map((product) => product.id),
      top_rated: topRated.items.map((product) => product.id),
      biggest_discount: biggestDiscount.items.map((product) => product.id),
    },
    categorySlugsByProductId,
    complete:
      newest.complete &&
      categoryResults.every(({ result }) => result.complete),
  };
}

export interface ShopProductsQuery {
  category?: string;
  size?: string;
  colour?: string;
  inStock?: boolean;
  sort?: ShopSortOption;
  q?: string;
  page?: number;
  limit?: number;
}

export function sanitizeShopSort(input?: string): ShopSortOption {
  if (input && (SHOP_SORT_OPTIONS as readonly string[]).includes(input)) {
    return input as ShopSortOption;
  }
  return "newest";
}

export async function fetchPublicProducts(
  query: ShopProductsQuery,
): Promise<PaginatedProductsResponseDto & { error?: boolean }> {
  const sp = new URLSearchParams();
  if (query.category) sp.set("category", query.category);
  if (query.size) sp.set("size", query.size);
  if (query.colour) sp.set("colour", query.colour);
  if (query.inStock) sp.set("inStock", "true");
  sp.set("sort", sanitizeShopSort(query.sort));
  if (query.q) sp.set("q", query.q);
  if (query.page && query.page > 1) sp.set("page", String(query.page));
  if (query.limit) sp.set("limit", String(query.limit));

  const data = await serverFetchJson<PaginatedProductsResponseDto>(
    `/products?${sp.toString()}`,
    { revalidate: SHOP_REVALIDATE_SECONDS },
  );
  if (!data) {
    return {
      items: [],
      meta: {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
        total: 0,
        totalPages: 0,
      },
      error: true,
    };
  }
  return data;
}

export async function fetchProductBySlug(
  slug: string,
): Promise<ProductDetailDto | null> {
  return serverFetchJson<ProductDetailDto>(
    `/products/${encodeURIComponent(slug)}`,
    { revalidate: 30 },
  );
}

export async function fetchProductReviews(
  slug: string,
  page = 1,
  limit = 10,
): Promise<ProductReviewsResponseDto> {
  const data = await serverFetchJson<ProductReviewsResponseDto>(
    `/products/${encodeURIComponent(slug)}/reviews?page=${page}&limit=${limit}`,
    { revalidate: false },
  );
  return (
    data ?? {
      summary: { average: 0, count: 0 },
      items: [],
      meta: { page, limit, total: 0, totalPages: 0 },
    }
  );
}

export async function fetchAiRecommendations(
  productSlug?: string,
  limit = 4,
): Promise<AiRecommendationsResponseDto> {
  const qs = new URLSearchParams();
  if (productSlug) qs.set("productSlug", productSlug);
  qs.set("limit", String(limit));
  const data = await serverFetchJson<AiRecommendationsResponseDto>(
    `/ai/recommendations?${qs.toString()}`,
    { revalidate: 60 },
  );
  return data ?? { items: [], strategy: "trending" };
}

export async function shopProxyFetch<T>(
  proxyPath: string,
  init?: RequestInit,
): Promise<T> {
  const path = proxyPath.startsWith("/") ? proxyPath : `/${proxyPath}`;
  const res = await fetch(`/api/shop${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const retryHeader = res.headers.get("retry-after");
  const retryAfterSeconds = retryHeader
    ? Number.parseInt(retryHeader, 10)
    : undefined;

  let payload: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    const errObj =
      payload && typeof payload === "object"
        ? (payload as { message?: string | string[]; code?: string })
        : null;
    const rawMsg = errObj?.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(", ")
      : rawMsg || "Something went wrong. Please try again.";
    throw new ShopApiError({
      statusCode: res.status,
      message,
      code: errObj?.code,
      retryAfterSeconds: Number.isFinite(retryAfterSeconds)
        ? retryAfterSeconds
        : undefined,
    });
  }

  return payload as T;
}

export async function authProxyFetch<T>(
  authPath: string,
  init?: RequestInit,
): Promise<T> {
  const path = authPath.startsWith("/") ? authPath : `/${authPath}`;
  const res = await fetch(`/api/auth${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const retryHeader = res.headers.get("retry-after");
  const retryAfterSeconds = retryHeader
    ? Number.parseInt(retryHeader, 10)
    : undefined;

  let payload: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    const errObj =
      payload && typeof payload === "object"
        ? (payload as { message?: string | string[]; code?: string })
        : null;
    const rawMsg = errObj?.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(", ")
      : rawMsg || "Something went wrong. Please try again.";
    throw new ShopApiError({
      statusCode: res.status,
      message,
      code: errObj?.code,
      retryAfterSeconds: Number.isFinite(retryAfterSeconds)
        ? retryAfterSeconds
        : undefined,
    });
  }

  return payload as T;
}
