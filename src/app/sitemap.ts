import type { MetadataRoute } from "next";
import { fetchPublicProducts } from "@/lib/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/shop`, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/delivery`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/returns-policy`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/privacy`, changeFrequency: "monthly", priority: 0.3 },
  ];

  try {
    const productsData = await fetchPublicProducts({ limit: 48, page: 1 });
    const productRoutes: MetadataRoute.Sitemap = productsData.items.map((p) => ({
      url: `${siteUrl}/product/${p.slug}`,
      changeFrequency: "weekly",
      priority: 0.9,
    }));
    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
