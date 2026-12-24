import { z } from "zod";

/**
 * Mirrored from backend/src/common/contracts.ts.
 * Keep in sync with backend DTOs and enums.
 */

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "returned",
  "delivery_failed",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["cod", "bkash_manual", "online"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = [
  "unpaid",
  "pending_verification",
  "paid",
  "refunded",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const DELIVERY_ZONES = ["inside_dhaka", "outside_dhaka"] as const;
export type DeliveryZone = (typeof DELIVERY_ZONES)[number];

export const PRODUCT_STATUSES = ["draft", "active", "archived"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const REVIEW_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "published",
  "hidden",
] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const REVIEW_SOURCES = [
  "website",
  "facebook",
  "instagram",
  "whatsapp",
  "store",
] as const;
export type ReviewSource = (typeof REVIEW_SOURCES)[number];

export const RETURN_TYPES = ["return", "exchange"] as const;
export type ReturnType = (typeof RETURN_TYPES)[number];

export const RETURN_STATUSES = [
  "requested",
  "approved",
  "rejected",
  "received",
  "refunded",
  "exchanged",
] as const;
export type ReturnStatus = (typeof RETURN_STATUSES)[number];

/** Approved Shop sort options (system-design.md §6 — never price) */
export const SHOP_SORT_OPTIONS = [
  "newest",
  "best_selling",
  "top_rated",
  "biggest_discount",
] as const;
export type ShopSortOption = (typeof SHOP_SORT_OPTIONS)[number];

export const HOMEPAGE_SECTION_KEYS = [
  "new_arrivals",
  "categories",
  "best_sellers",
  "hot_deals",
  "trust",
  "collection_banner",
  "story",
  "voices",
  "gallery",
] as const;
export type HomepageSectionKey = (typeof HOMEPAGE_SECTION_KEYS)[number];

export const TRUST_ICON_KEYS = [
  "banknote",
  "globe",
  "refresh_cw",
  "truck",
  "phone",
  "shield_check",
  "sparkles",
] as const;
export type TrustIconKey = (typeof TRUST_ICON_KEYS)[number];

export interface CollectionBannerConfig {
  headline?: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaLink?: string;
}

export interface StoryConfig {
  heading?: string;
  caption?: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaLink?: string;
  stats?: Array<{ label: string; value: string }>;
}

export interface TrustSectionConfig {
  items?: Array<{ icon: TrustIconKey; label: string }>;
}

export interface GalleryConfig {
  heading?: string;
  items?: Array<{ imageUrl: string; alt?: string; productSlug?: string }>;
}

export const BD_PHONE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;

export function normalizeBdPhone(input: string): string {
  const digits = input.replace(/[^\d+]/g, "");
  if (!BD_PHONE_REGEX.test(digits)) {
    throw new Error("Invalid Bangladesh mobile number");
  }
  const local = digits.replace(/^\+?88/, "");
  return `+88${local}`;
}

export function isValidBdPhone(input: string): boolean {
  const digits = input.replace(/[^\d+]/g, "");
  if (!BD_PHONE_REGEX.test(digits)) return false;
  const local = digits.replace(/^\+?88/, "");
  return /^01[3-9]\d{8}$/.test(local);
}

/** Format integer paisa (৳1 = 100 paisa) into BDT display string (e.g. ৳1,290). */
export function formatBdtPaisa(paisa: number): string {
  const taka = Math.round(paisa / 100);
  return `৳${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(taka)}`;
}

export const apiErrorSchema = z.object({
  statusCode: z.number().int(),
  message: z.string(),
  code: z.string().optional(),
});
export type ApiErrorResponse = z.infer<typeof apiErrorSchema>;

export const campaignSourceSchema = z.object({
  utmSource: z.string().max(120).optional(),
  utmMedium: z.string().max(120).optional(),
  utmCampaign: z.string().max(120).optional(),
  utmTerm: z.string().max(120).optional(),
  utmContent: z.string().max(120).optional(),
  fbclid: z.string().max(255).optional(),
  gclid: z.string().max(255).optional(),
  referrer: z.string().max(500).optional(),
});
export type CampaignSourceDto = z.infer<typeof campaignSourceSchema>;

export const publicSettingsSchema = z.object({
  deliveryCharges: z.object({
    insideDhakaPaisa: z.number().int().nonnegative(),
    outsideDhakaPaisa: z.number().int().nonnegative(),
    freeDeliveryThresholdPaisa: z.number().int().positive().nullable(),
  }),
  paymentMethods: z.object({
    codEnabled: z.boolean(),
    bkashManualEnabled: z.boolean(),
    onlineEnabled: z.boolean(),
    bkashNumber: z.string(),
    bkashInstructions: z.string(),
  }),
  shopContact: z.object({
    brandName: z.string(),
    hotline: z.string(),
    whatsappNumber: z.string(),
    email: z.string(),
    address: z.string(),
    businessHours: z.string().default("Daily, 10:00 AM – 10:00 PM"),
    facebookUrl: z.string().default(""),
    instagramUrl: z.string().default(""),
    tiktokUrl: z.string().default(""),
    youtubeUrl: z.string().default(""),
    whatsappUrl: z.string().default(""),
    mapEnabled: z.boolean().default(false),
    mapTitle: z.string().default("Visit HeFly"),
    mapAddressLabel: z.string().default(""),
    mapEmbedUrl: z.string().nullable().default(null),
    mapDirectionsUrl: z.string().nullable().default(null),
  }),
  turnstileEnabled: z.boolean(),
  aiAssistantEnabled: z.boolean().default(true),
  brand: z
    .object({
      siteName: z.string().default("HeFly"),
      siteTagline: z.string().default("Everyday Menswear Built Right."),
      headerLogoUrl: z.string().nullable().default(null),
      footerLogoUrl: z.string().nullable().default(null),
      faviconUrl: z.string().nullable().default(null),
      ogImageUrl: z.string().nullable().default(null),
      announcementText: z.string().default(""),
    })
    .default({
      siteName: "HeFly",
      siteTagline: "Everyday Menswear Built Right.",
      headerLogoUrl: null,
      footerLogoUrl: null,
      faviconUrl: null,
      ogImageUrl: null,
      announcementText: "",
    }),
  tracking: z
    .object({
      gtmContainerId: z.string(),
      metaPixelId: z.string(),
      ga4MeasurementId: z.string(),
      googleSiteVerification: z.string(),
    })
    .default({
      gtmContainerId: "",
      metaPixelId: "",
      ga4MeasurementId: "",
      googleSiteVerification: "",
    }),
});
export type PublicSettingsDto = z.infer<typeof publicSettingsSchema>;

export const productCardVariantSchema = z.object({
  id: z.string().uuid(),
  size: z.string(),
  colour: z.string(),
  priceOverride: z.number().int().nonnegative().nullable(),
  stockQty: z.number().int().nonnegative(),
});
export type ProductCardVariantDto = z.infer<typeof productCardVariantSchema>;

export const productCardSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  basePrice: z.number().int().nonnegative(),
  compareAtPrice: z.number().int().positive().nullable(),
  discountPercent: z.number().int().min(0).max(100),
  primaryImageUrl: z.string().nullable(),
  primaryImageAlt: z.string(),
  secondaryImageUrl: z.string().nullable().optional(),
  isNewArrival: z.boolean(),
  isBestSeller: z.boolean(),
  isHotDeal: z.boolean(),
  hotDealEndsAt: z.string().nullable(),
  inStock: z.boolean(),
  variants: z.array(productCardVariantSchema).optional(),
});
export type ProductCardDto = z.infer<typeof productCardSchema>;

export const categoryPublicSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  imageUrl: z.string().nullable(),
  sortOrder: z.number().int(),
  parentId: z.string().uuid().nullable(),
});
export type CategoryPublicDto = z.infer<typeof categoryPublicSchema>;

export const paginatedProductsResponseSchema = z.object({
  items: z.array(productCardSchema),
  meta: z.object({
    page: z.number().int().min(1),
    limit: z.number().int().min(1),
    total: z.number().int().min(0),
    totalPages: z.number().int().min(0),
  }),
});
export type PaginatedProductsResponseDto = z.infer<
  typeof paginatedProductsResponseSchema
>;

export const homeContentResponseSchema = z.object({
  banners: z.array(
    z.object({
      id: z.string().uuid(),
      title: z.string(),
      subtitle: z.string().nullable(),
      desktopImageUrl: z.string(),
      mobileImageUrl: z.string(),
      linkUrl: z.string(),
      ctaLabel: z.string().nullable(),
      pricePaisa: z.number().int().positive().nullable(),
      compareAtPricePaisa: z.number().int().positive().nullable(),
      sortOrder: z.number().int(),
    }),
  ),
  sections: z.array(
    z.object({
      key: z.enum(HOMEPAGE_SECTION_KEYS),
      sortOrder: z.number().int(),
      isActive: z.boolean(),
      config: z.record(z.string(), z.unknown()),
    }),
  ),
  categories: z.array(categoryPublicSchema),
  newArrivals: z.array(productCardSchema),
  bestSellers: z.array(productCardSchema),
  hotDeals: z.array(productCardSchema),
  voices: z.array(
    z.object({
      id: z.string().uuid(),
      reviewerName: z.string(),
      rating: z.number().int().min(1).max(5),
      text: z.string(),
      isVerifiedPurchase: z.boolean(),
      source: z.enum(REVIEW_SOURCES).optional(),
      customerCity: z.string().nullable().optional(),
      imageUrls: z.array(z.string()).optional(),
      isPinned: z.boolean().optional(),
      reviewedAt: z.string().optional(),
      product: z.object({
        id: z.string().uuid(),
        name: z.string(),
        slug: z.string(),
        basePrice: z.number().int().nonnegative(),
        primaryImageUrl: z.string().nullable(),
      }),
    }),
  ),
});
export type HomeContentDto = z.infer<typeof homeContentResponseSchema>;

export const authTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  expiresInSeconds: z.number().int().positive(),
});

export const customerAuthResponseSchema = authTokensSchema.extend({
  user: z.object({
    id: z.string().uuid(),
    name: z.string(),
    email: z.string().email(),
    phone: z.string().nullable(),
    preferredSize: z.string().nullable(),
  }),
});
export type CustomerAuthResponseDto = z.infer<
  typeof customerAuthResponseSchema
>;

export const COUPON_TYPES = ["percent", "fixed", "free_delivery"] as const;
export type CouponType = (typeof COUPON_TYPES)[number];

export const orderItemSnapshotSchema = z.object({
  id: z.string().uuid(),
  productId: z.string().uuid(),
  variantId: z.string().uuid(),
  nameSnapshot: z.string(),
  size: z.string(),
  colour: z.string(),
  sku: z.string().nullable().optional(),
  unitPrice: z.number().int().nonnegative(),
  qty: z.number().int().positive(),
  lineTotal: z.number().int().nonnegative(),
  imageUrlSnapshot: z.string().nullable(),
});
export type OrderItemSnapshotDto = z.infer<typeof orderItemSnapshotSchema>;

export const orderConfirmationSchema = z.object({
  id: z.string().uuid(),
  orderNumber: z.string(),
  status: z.enum(ORDER_STATUSES),
  subtotal: z.number().int().nonnegative(),
  deliveryCharge: z.number().int().nonnegative(),
  discountTotal: z.number().int().nonnegative(),
  grandTotal: z.number().int().nonnegative(),
  paymentMethod: z.enum(PAYMENT_METHODS),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  deliveryZone: z.enum(DELIVERY_ZONES),
  needsReview: z.boolean(),
  createdAt: z.string(),
  receiptToken: z.string().optional(),
  items: z.array(orderItemSnapshotSchema),
});
export type OrderConfirmationDto = z.infer<typeof orderConfirmationSchema>;

export const orderReceiptSchema = z.object({
  orderNumber: z.string(),
  status: z.enum(ORDER_STATUSES),
  subtotal: z.number().int().nonnegative(),
  deliveryCharge: z.number().int().nonnegative(),
  discountTotal: z.number().int().nonnegative(),
  grandTotal: z.number().int().nonnegative(),
  paymentMethod: z.enum(PAYMENT_METHODS),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  deliveryZone: z.enum(DELIVERY_ZONES),
  shippingName: z.string(),
  maskedPhone: z.string(),
  shippingAddress: z.string(),
  courierProvider: z.string().nullable().optional(),
  courierName: z.string().nullable().optional(),
  courierMode: z.string().nullable().optional(),
  courierTrackingCode: z.string().nullable().optional(),
  trackingCode: z.string().nullable().optional(),
  createdAt: z.string(),
  items: z.array(orderItemSnapshotSchema),
});
export type OrderReceiptDto = z.infer<typeof orderReceiptSchema>;

export const trackOrderResponseSchema = z.object({
  orderNumber: z.string(),
  status: z.enum(ORDER_STATUSES),
  paymentMethod: z.enum(PAYMENT_METHODS),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  deliveryZone: z.enum(DELIVERY_ZONES).optional(),
  shippingName: z.string().optional(),
  maskedPhone: z.string().optional(),
  shippingAddress: z.string().optional(),
  receiptToken: z.string().optional(),
  subtotal: z.number().int().nonnegative(),
  deliveryCharge: z.number().int().nonnegative(),
  discountTotal: z.number().int().nonnegative(),
  grandTotal: z.number().int().nonnegative(),
  courierProvider: z.string().nullable(),
  courierName: z.string().nullable().optional(),
  courierMode: z.string().nullable().optional(),
  courierTrackingCode: z.string().nullable().optional(),
  trackingCode: z.string().nullable(),
  createdAt: z.string(),
  items: z.array(
    orderItemSnapshotSchema.omit({ productId: true, variantId: true }),
  ),
  statusHistory: z.array(
    z.object({
      fromStatus: z.enum(ORDER_STATUSES).nullable(),
      toStatus: z.enum(ORDER_STATUSES),
      actor: z.enum(["system", "customer", "admin", "courier"]),
      note: z.string().nullable(),
      createdAt: z.string(),
    }),
  ),
});
export type TrackOrderResponseDto = z.infer<typeof trackOrderResponseSchema>;

export const cartResponseSchema = z.object({
  id: z.string().uuid(),
  items: z.array(
    z.object({
      id: z.string().uuid(),
      variantId: z.string().uuid(),
      productId: z.string().uuid(),
      productName: z.string(),
      productSlug: z.string(),
      size: z.string(),
      colour: z.string(),
      sku: z.string(),
      unitPrice: z.number().int().nonnegative(),
      qty: z.number().int().positive(),
      stockQty: z.number().int().nonnegative(),
      lineTotal: z.number().int().nonnegative(),
      imageUrl: z.string().nullable(),
    }),
  ),
  subtotal: z.number().int().nonnegative(),
  totalItems: z.number().int().nonnegative(),
});
export type CartResponseDto = z.infer<typeof cartResponseSchema>;

export const couponEvaluationSchema = z.object({
  couponId: z.string().uuid(),
  code: z.string(),
  type: z.enum(COUPON_TYPES),
  discountTotalPaisa: z.number().int().nonnegative(),
  freeDelivery: z.boolean(),
});
export type CouponEvaluationDto = z.infer<typeof couponEvaluationSchema>;

export const customerAddressSchema = z.object({
  id: z.string().uuid(),
  label: z.string(),
  recipientName: z.string(),
  phone: z.string(),
  addressLine: z.string(),
  area: z.string(),
  district: z.string(),
  zone: z.enum(DELIVERY_ZONES),
  isDefault: z.boolean(),
});
export type CustomerAddressDto = z.infer<typeof customerAddressSchema>;

export interface ProductImageDto {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductVariantDto {
  id: string;
  size: string;
  colour: string;
  colourHex: string | null;
  sku: string;
  priceOverride: number | null;
  stockQty: number;
  lowStockThreshold: number;
}

export interface SizeChartRowDto {
  size: string;
  chest?: string;
  length?: string;
  shoulder?: string;
  waist?: string;
}

export interface ProductDetailDto {
  id: string;
  name: string;
  slug: string;
  description: string;
  fabricGsm: string | null;
  basePrice: number;
  compareAtPrice: number | null;
  discountPercent: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isHotDeal: boolean;
  hotDealEndsAt: string | null;
  sizeChart: SizeChartRowDto[] | null;
  seoTitle: string | null;
  seoDescription: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
  images: ProductImageDto[];
  variants: ProductVariantDto[];
  ratingSummary: {
    average: number;
    count: number;
  };
}

export interface ProductReviewItemDto {
  id: string;
  reviewerName: string;
  rating: number;
  text: string;
  isVerifiedPurchase: boolean;
  source?: ReviewSource;
  customerCity?: string | null;
  imageUrls?: string[];
  isPinned?: boolean;
  reviewedAt?: string;
  createdAt: string;
}

export interface ProductReviewsResponseDto {
  summary: {
    average: number;
    count: number;
  };
  items: ProductReviewItemDto[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SearchSuggestResponseDto {
  items: z.infer<typeof productCardSchema>[];
  popularQueries: string[];
}

export interface NotificationPrefsDto {
  orderEmail: boolean;
  promoEmail: boolean;
  smsUpdates: boolean;
}

export interface CustomerProfileDto {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  preferredSize: string | null;
  notificationPrefs: NotificationPrefsDto;
  createdAt: string;
}

export interface CustomerOrderSummaryDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  deliveryCharge: number;
  discountTotal: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  courierProvider: string | null;
  trackingCode: string | null;
  createdAt: string;
  items: OrderItemSnapshotDto[];
}

export interface CustomerOrdersResponseDto {
  items: CustomerOrderSummaryDto[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CustomerOrderDetailDto extends CustomerOrderSummaryDto {
  deliveryZone: DeliveryZone;
  shippingSnapshot: {
    recipientName: string;
    phone: string;
    addressLine: string;
    area: string;
    district: string;
    zone: DeliveryZone;
  };
  statusHistory: Array<{
    fromStatus: OrderStatus | null;
    toStatus: OrderStatus;
    actor: "system" | "customer" | "admin" | "courier";
    note: string | null;
    createdAt: string;
  }>;
}

export interface ReturnRequestItemDto {
  orderItemId: string;
  variantId: string;
  qty: number;
  desiredSize?: string;
  desiredColour?: string;
}

export interface ReturnRequestDto {
  id: string;
  orderId: string;
  customerId: string;
  type: ReturnType;
  reason: string;
  items: ReturnRequestItemDto[];
  status: ReturnStatus;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export const aiChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1000),
});
export type AiChatMessageDto = z.infer<typeof aiChatMessageSchema>;

export const aiChatRequestSchema = z.object({
  message: z.string().trim().min(1).max(500),
  history: z.array(aiChatMessageSchema).max(6).optional(),
  currentProductSlug: z.string().trim().max(180).optional(),
});
export type AiChatRequestDto = z.infer<typeof aiChatRequestSchema>;

export interface AiChatResponseDto {
  reply: string;
  products: ProductCardDto[];
  provider: "gateway" | "fallback";
}

export interface AiRecommendationsResponseDto {
  items: ProductCardDto[];
  strategy: "personalized" | "similar" | "trending";
}

export interface MarketingBrowserEventDto {
  eventName: "ViewContent" | "AddToCart" | "InitiateCheckout";
  eventId: string;
  eventSourceUrl?: string;
  fbp?: string;
  fbc?: string;
  email?: string;
  phone?: string;
  currency?: string;
  valuePaisa?: number;
  contentIds?: string[];
  contentName?: string;
  numItems?: number;
}

export interface CartLeadCaptureDto {
  guestToken?: string;
  name?: string;
  email?: string;
  phone?: string;
  marketingConsent?: boolean;
  campaignSource?: CampaignSourceDto;
  items: Array<{ variantId: string; qty: number }>;
}
