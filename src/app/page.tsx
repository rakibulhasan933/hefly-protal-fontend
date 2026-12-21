import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { GsapHomeEffects } from "@/components/home/gsap-home-effects";
import { HeroSlider } from "@/components/home/hero-slider";
import { HotDealsCountdown } from "@/components/home/hot-deals-countdown";
import { ProductCard } from "@/components/shop/product-card";
import { fetchHomeContent, fetchPublicSettings } from "@/lib/api";
import {
  formatBdtPaisa,
  HOMEPAGE_SECTION_KEYS,
  type CollectionBannerConfig,
  type GalleryConfig,
  type HomepageSectionKey,
  type StoryConfig,
  type TrustIconKey,
  type TrustSectionConfig,
} from "@/lib/contracts";

export const revalidate = 60;

export default async function HomePage() {
  const [home, settings] = await Promise.all([
    fetchHomeContent(),
    fetchPublicSettings(),
  ]);

  const orderedActiveKeys: HomepageSectionKey[] =
    home.sections.length > 0
      ? [...home.sections]
          .filter((s) => s.isActive)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((s) => s.key)
      : [...HOMEPAGE_SECTION_KEYS];

  const nearestDealEnd =
    home.hotDeals.find((p) => p.hotDealEndsAt)?.hotDealEndsAt ?? null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: settings.shopContact.brandName,
    url: siteUrl,
    telephone: settings.shopContact.hotline,
    email: settings.shopContact.email,
    address: settings.shopContact.address,
  };

  const sectionMap = new Map(home.sections.map((s) => [s.key, s]));

  const TRUST_ICONS: Record<TrustIconKey, typeof Banknote> = {
    banknote: Banknote,
    refresh_cw: RefreshCw,
    truck: Truck,
    phone: Phone,
    shield_check: ShieldCheck,
    sparkles: Sparkles,
  };

  const renderSection = (key: HomepageSectionKey) => {
    const sectionMeta = sectionMap.get(key);
    const sectionConfig = (sectionMeta?.config ?? {}) as Record<string, unknown>;
    switch (key) {
      case "new_arrivals":
        if (home.newArrivals.length === 0) return null;
        return (
          <section
            key="new_arrivals"
            data-gsap-reveal
            className="mx-auto max-w-[1320px] px-3 pt-10 sm:px-5 sm:pt-12"
          >
            <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                  01 / Just Landed
                </p>
                <h2 className="mt-1 text-2xl font-black tracking-tight uppercase sm:text-3xl">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/shop?sort=newest"
                className="inline-flex min-h-11 items-center gap-2 border border-primary bg-white px-4 text-xs font-bold uppercase tracking-wider hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <span>View All</span>
                <ArrowRight className="size-4" strokeWidth={1.9} />
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {home.newArrivals.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        );

      case "categories":
        if (home.categories.length === 0) return null;
        return (
          <section
            key="categories"
            data-gsap-reveal
            className="mx-auto max-w-[1320px] px-3 pt-10 sm:px-5 sm:pt-12"
          >
            <div className="border-b border-border pb-4">
              <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                02 / Categories
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-tight uppercase sm:text-3xl">
                Shop by Category
              </h2>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {home.categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex flex-col justify-between border border-border bg-white p-4 transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  <div className="relative aspect-[4/3] w-full bg-background overflow-hidden">
                    {cat.imageUrl ? (
                      <Image
                        src={cat.imageUrl}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-extrabold uppercase tracking-widest text-foreground">
                        {cat.name}
                      </div>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm font-bold uppercase tracking-wide">
                      {cat.name}
                    </span>
                    <ArrowRight className="size-4" strokeWidth={1.9} />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );

      case "best_sellers":
        if (home.bestSellers.length === 0) return null;
        return (
          <section
            key="best_sellers"
            data-gsap-reveal
            className="mx-auto max-w-[1320px] px-3 pt-10 sm:px-5 sm:pt-12"
          >
            <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                  03 / Most Loved
                </p>
                <h2 className="mt-1 text-2xl font-black tracking-tight uppercase sm:text-3xl">
                  Best Sellers
                </h2>
              </div>
              <Link
                href="/shop?sort=best_selling"
                className="inline-flex min-h-11 items-center gap-2 border border-primary bg-white px-4 text-xs font-bold uppercase tracking-wider hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <span>View All</span>
                <ArrowRight className="size-4" strokeWidth={1.9} />
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {home.bestSellers.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        );

      case "hot_deals":
        if (home.hotDeals.length === 0) return null;
        return (
          <section
            key="hot_deals"
            data-gsap-reveal
            className="mt-12 border-y border-border bg-background py-10 sm:py-12"
          >
            <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-8 px-3 sm:px-5 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                  04 / Limited Time
                </p>
                <h2 className="mt-1 text-4xl font-black tracking-tight uppercase sm:text-5xl">
                  Hot Deals
                </h2>
                <HotDealsCountdown targetIso={nearestDealEnd} />
                <Link
                  href="/shop?sort=biggest_discount"
                  className="mt-6 inline-flex min-h-11 items-center gap-2 bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                >
                  <span>Shop The Sale</span>
                  <ArrowRight className="size-4" strokeWidth={1.9} />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7">
                {home.hotDeals.slice(0, 4).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        );

      case "trust": {
        const cfg = sectionConfig as TrustSectionConfig;
        const trustItems =
          Array.isArray(cfg.items) && cfg.items.length > 0
            ? cfg.items
            : [
                { icon: "banknote" as const, label: "Cash on Delivery" },
                { icon: "refresh_cw" as const, label: "7-Day Size Exchange" },
                { icon: "truck" as const, label: "Fast Nationwide Delivery" },
                {
                  icon: "phone" as const,
                  label: `Hotline ${settings.shopContact.hotline}`,
                },
              ];

        return (
          <section
            key="trust"
            data-gsap-reveal
            className="mx-auto max-w-[1320px] px-3 pt-10 sm:px-5"
          >
            <div className="grid grid-cols-2 gap-3 border border-border bg-white sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-border">
              {trustItems.slice(0, 4).map((item, idx) => {
                const Icon = TRUST_ICONS[item.icon] ?? Banknote;
                return (
                  <div key={`${item.icon}-${idx}`} className="flex items-center gap-3 p-4">
                    <Icon className="size-5 shrink-0" strokeWidth={1.9} />
                    <span className="text-xs font-bold uppercase tracking-wide">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case "collection_banner": {
        const cfg = sectionConfig as CollectionBannerConfig;
        const bannerImg =
          cfg.imageUrl ||
          home.banners[0]?.desktopImageUrl ||
          home.newArrivals[0]?.primaryImageUrl ||
          "";
        if (!bannerImg) return null;
        const headline = cfg.headline || "Seasonal Collection";
        const ctaLabel = cfg.ctaLabel || "Explore Collection";
        const ctaLink = cfg.ctaLink || "/shop";

        return (
          <section
            key="collection_banner"
            data-gsap-reveal
            className="mx-auto max-w-[1320px] px-3 pt-10 sm:px-5 sm:pt-12"
          >
            <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full border border-border bg-white overflow-hidden">
              <Image
                src={bannerImg}
                alt={headline}
                fill
                sizes="(max-width: 1320px) 100vw, 1320px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/50 to-transparent flex items-center p-6 sm:p-10">
                <div className="max-w-md space-y-4">
                  <h2 className="text-2xl font-black tracking-tight uppercase sm:text-4xl text-foreground">
                    {headline}
                  </h2>
                  <Link
                    href={ctaLink}
                    className="inline-flex min-h-11 items-center gap-2 bg-primary px-5 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="size-4" strokeWidth={1.9} />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      }

      case "story": {
        const cfg = sectionConfig as StoryConfig;
        const storyImage =
          cfg.imageUrl ||
          home.banners[0]?.desktopImageUrl ||
          home.newArrivals[0]?.primaryImageUrl ||
          "/demo/jacket-placeholder.webp";
        const heading =
          cfg.heading || "Built in Dhaka. Tested for Daily Wear.";
        const caption = cfg.caption || "";
        const ctaLabel = cfg.ctaLabel || "Read Our Story";
        const ctaLink = cfg.ctaLink || "/about";
        const stats = Array.isArray(cfg.stats) ? cfg.stats.slice(0, 3) : [];

        return (
          <section
            key="story"
            data-gsap-reveal
            className="mx-auto max-w-[1320px] px-3 pt-10 sm:px-5 sm:pt-12"
          >
            <div className="grid grid-cols-1 border border-border bg-white md:grid-cols-2">
              <div className="relative aspect-[4/3] w-full bg-background md:aspect-auto md:min-h-[300px]">
                <Image
                  src={storyImage}
                  alt={heading}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-10">
                <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                  05 / Our Craft
                </p>
                <h2 className="mt-2 text-2xl font-black tracking-tight uppercase sm:text-3xl">
                  {heading}
                </h2>
                {caption && (
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                    {caption}
                  </p>
                )}
                {stats.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-2 border-y border-border py-3">
                    {stats.map((st, idx) => (
                      <div key={idx}>
                        <p className="text-sm font-black tabular-nums">
                          {st.value}
                        </p>
                        <p className="text-[10px] font-bold uppercase text-muted-foreground">
                          {st.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-5">
                  <Link
                    href={ctaLink}
                    className="inline-flex min-h-11 items-center gap-2 border border-primary bg-primary px-5 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="size-4" strokeWidth={1.9} />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      }

      case "voices":
        if (home.voices.length === 0) return null;
        return (
          <section
            key="voices"
            data-gsap-reveal
            className="mx-auto max-w-[1320px] px-3 pt-10 sm:px-5 sm:pt-12"
          >
            <div className="border-b border-border pb-4">
              <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                06 / Worn &amp; Verified
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-tight uppercase sm:text-3xl">
                Customer Voices
              </h2>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
              {home.voices.map((voice) => (
                <figure
                  key={voice.id}
                  className="flex flex-col justify-between border border-border bg-white p-4"
                >
                  <div>
                    {/* Ordered product header */}
                    <Link
                      href={`/product/${voice.product.slug}`}
                      className="flex items-center gap-3 border-b border-border pb-3 hover:bg-muted/40"
                    >
                      <div className="relative size-14 shrink-0 border border-border bg-background overflow-hidden">
                        {voice.product.primaryImageUrl ? (
                          <Image
                            src={voice.product.primaryImageUrl}
                            alt={voice.product.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px]">
                            Hefly
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">
                          {voice.product.name}
                        </p>
                        <p className="text-xs font-bold text-muted-foreground tabular-nums">
                          {formatBdtPaisa(voice.product.basePrice)}
                        </p>
                      </div>
                    </Link>

                    <div
                      className="mt-3 flex items-center gap-1"
                      aria-label={`${voice.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={
                            idx < voice.rating
                              ? "size-3.5 fill-foreground text-foreground"
                              : "size-3.5 text-muted-foreground/40"
                          }
                          strokeWidth={1.9}
                        />
                      ))}
                    </div>

                    <blockquote className="mt-2.5 text-sm leading-relaxed text-foreground">
                      &ldquo;{voice.text}&rdquo;
                    </blockquote>
                  </div>

                  <figcaption className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-bold text-foreground">
                      {voice.reviewerName}
                    </span>
                    {voice.isVerifiedPurchase && (
                      <span className="border border-border bg-background px-2 py-0.5 text-[10px] font-bold uppercase text-foreground">
                        Verified Buyer
                      </span>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        );

      case "gallery": {
        const cfg = sectionConfig as GalleryConfig;
        const customItems =
          Array.isArray(cfg.items) && cfg.items.length > 0
            ? cfg.items
            : null;
        const fallbackItems = [
          ...home.newArrivals,
          ...home.bestSellers,
          ...home.hotDeals,
        ]
          .filter(
            (p, idx, arr) =>
              Boolean(p.primaryImageUrl) &&
              arr.findIndex((x) => x.id === p.id) === idx,
          )
          .slice(0, 4)
          .map((p) => ({
            imageUrl: p.primaryImageUrl || "",
            alt: p.name,
            productSlug: p.slug,
          }));

        const galleryItems = customItems ?? fallbackItems;
        if (galleryItems.length === 0) return null;

        return (
          <section
            key="gallery"
            data-gsap-reveal
            className="mx-auto max-w-[1320px] px-3 pt-10 pb-8 sm:px-5 sm:pt-12"
          >
            <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
              <h2 className="text-xl font-black tracking-tight uppercase sm:text-2xl">
                {cfg.heading || "#WearHefly"}
              </h2>
              <Link
                href="/shop"
                className="text-xs font-bold uppercase tracking-wider hover:underline"
              >
                Explore All
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {galleryItems.map((item, idx) => (
                <Link
                  key={`${item.imageUrl}-${idx}`}
                  href={
                    item.productSlug
                      ? `/product/${encodeURIComponent(item.productSlug)}`
                      : "/shop"
                  }
                  className="hefly-card-media relative aspect-square border border-border bg-white overflow-hidden"
                >
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.alt || "Hefly lookbook"}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover"
                    />
                  )}
                </Link>
              ))}
            </div>
          </section>
        );
      }

      default:
        return null;
    }
  };

  return (
    <GsapHomeEffects>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <div className="pb-8">
        <HeroSlider banners={home.banners} />
        {orderedActiveKeys.map((key) => renderSection(key))}
      </div>
    </GsapHomeEffects>
  );
}
