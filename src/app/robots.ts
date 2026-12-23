import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/shop", "/product/", "/about", "/contact", "/delivery", "/returns-policy", "/privacy"],
        disallow: [
          "/cart",
          "/checkout",
          "/order-success",
          "/track-order",
          "/track",
          "/wishlist",
          "/api/",
        ],
      },
    ],
    sitemap: `${siteUrl.replace(/\/+$/, "")}/sitemap.xml`,
  };
}
