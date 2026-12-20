import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  Phone,
  RefreshCw,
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
  type HomepageSectionKey,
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

  const renderSection = (key: HomepageSectionKey) => {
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

      case "trust":
        return (
          <section
            key="trust"
            data-gsap-reveal
            className="mx-auto max-w-[1320px] px-3 pt-10 sm:px-5"
          >
            <div className="grid grid-cols-2 gap-3 border border-border bg-white sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-border">
              <div className="flex items-center gap-3 p-4">
                <Banknote className="size-5 shrink-0" strokeWidth={1.9} />
                <span className="text-xs font-bold uppercase tracking-wide">
                  Cash on Delivery
                </span>
              </div>
              <div className="flex items-center gap-3 p-4">
                <RefreshCw className="size-5 shrink-0" strokeWidth={1.9} />
                <span className="text-xs font-bold uppercase tracking-wide">
                  7-Day Size Exchange
                </span>
              </div>
              <div className="flex items-center gap-3 p-4">
                <Truck className="size-5 shrink-0" strokeWidth={1.9} />
                <span className="text-xs font-bold uppercase tracking-wide">
                  Fast Nationwide Delivery
                </span>
              </div>
              <div className="flex items-center gap-3 p-4">
                <Phone className="size-5 shrink-0" strokeWidth={1.9} />
                <span className="text-xs font-bold uppercase tracking-wide">
                  Hotline {settings.shopContact.hotline}
                </span>
              </div>
            </div>
          </section>
        );

      case "story": {
        const storyImage =
          home.banners[0]?.desktopImageUrl ||
          home.newArrivals[0]?.primaryImageUrl ||
          "/demo/jacket-placeholder.webp";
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
                  alt="Hefly fabric craft"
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
                  Built in Dhaka. Tested for Daily Wear.
                </h2>
                <div className="mt-5">
                  <Link
                    href="/about"
                    className="inline-flex min-h-11 items-center gap-2 border border-primary bg-primary px-5 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                  >
                    <span>Read Our Story</span>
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
        const galleryItems = [
          ...home.newArrivals,
          ...home.bestSellers,
          ...home.hotDeals,
        ]
          .filter(
            (p, idx, arr) =>
              Boolean(p.primaryImageUrl) &&
              arr.findIndex((x) => x.id === p.id) === idx,
          )
          .slice(0, 4);
        if (galleryItems.length === 0) return null;
        return (
          <section
            key="gallery"
            data-gsap-reveal
            className="mx-auto max-w-[1320px] px-3 pt-10 pb-8 sm:px-5 sm:pt-12"
          >
            <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
              <h2 className="text-xl font-black tracking-tight uppercase sm:text-2xl">
                #WearHefly
              </h2>
              <Link
                href="/shop"
                className="text-xs font-bold uppercase tracking-wider hover:underline"
              >
                Explore All
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {galleryItems.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.slug}`}
                  className="hefly-card-media relative aspect-square border border-border bg-white overflow-hidden"
                >
                  {item.primaryImageUrl && (
                    <Image
                      src={item.primaryImageUrl}
                      alt={item.name}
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
