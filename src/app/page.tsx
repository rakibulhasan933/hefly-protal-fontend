import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { GsapHomeEffects } from "@/components/home/gsap-home-effects";
import { HeroSlider } from "@/components/home/hero-slider";
import { HotDealsCountdown } from "@/components/home/hot-deals-countdown";
import { ProductCard } from "@/components/shop/product-card";
import { ShopImage } from "@/components/shop/shop-image";
import { fetchHomeContent, fetchPublicSettings } from "@/lib/api";
import {
  formatBdtPaisa,
  HOMEPAGE_SECTION_KEYS,
  type CollectionBannerConfig,
  type GalleryConfig,
  type HomepageSectionKey,
  type StoryConfig,
  type TrustSectionConfig,
} from "@/lib/contracts";
import { TrustStrip } from "@/components/home/trust-strip";

export const revalidate = 60;

const WRAP = "mx-auto w-full max-w-[1320px] px-3 sm:px-5";
const BUTTON =
  "inline-flex min-h-11 w-fit items-center gap-2 bg-black px-6 text-sm font-bold text-white hover:bg-black/85";

function Heading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-b-2 border-black pb-2">
      <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="inline-flex min-h-11 items-center gap-1 text-sm font-bold hover:underline"
        >
          View all <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [home, settings] = await Promise.all([
    fetchHomeContent(),
    fetchPublicSettings(),
  ]);
  const keys: HomepageSectionKey[] = Array.from(
    new Set(
      home.sections.length > 0
        ? [...home.sections]
            .filter((s) => s.isActive)
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((s) => s.key)
        : [...HOMEPAGE_SECTION_KEYS],
    ),
  );
  const { brandName, hotline, email, address } = settings.shopContact;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: brandName,
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    telephone: hotline,
    email,
    address,
  };
  const fallbackImage =
    home.banners[0]?.desktopImageUrl ||
    home.newArrivals[0]?.primaryImageUrl ||
    "";

  const products = (
    key: string,
    title: string,
    href: string,
    list: typeof home.newArrivals,
  ) =>
    list.length === 0 ? null : (
      <section key={key} data-gsap-reveal className={WRAP}>
        <Heading title={title} href={href} />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {list.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    );

  const render = (key: HomepageSectionKey) => {
    const config = (home.sections.find((s) => s.key === key)?.config ??
      {}) as Record<string, unknown>;
    switch (key) {
      case "new_arrivals":
        return products(
          key,
          "New Arrivals",
          "/shop?sort=newest",
          home.newArrivals,
        );
      case "best_sellers":
        return products(
          key,
          "Best Sellers",
          "/shop?sort=best_selling",
          home.bestSellers,
        );
      case "hot_deals":
        if (!home.hotDeals.length) return null;
        return (
          <section key={key} data-gsap-reveal className="bg-white py-8">
            <div className={WRAP}>
              <Heading title="Hot Deals" href="/shop?sort=biggest_discount" />
              <div className="mb-5">
                <HotDealsCountdown
                  targetIso={
                    home.hotDeals.find((p) => p.hotDealEndsAt)?.hotDealEndsAt ??
                    null
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {home.hotDeals.slice(0, 4).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          </section>
        );
      case "categories":
        if (!home.categories.length) return null;
        return (
          <section key={key} data-gsap-reveal className={WRAP}>
            <Heading title="Shop by Category" />
            <div className="flex flex-wrap gap-3">
              {home.categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/shop?category=${encodeURIComponent(c.slug)}`}
                  className="group relative h-52 flex-1 basis-[40%] overflow-hidden bg-white sm:h-72 lg:basis-[22%]"
                >
                  <ShopImage
                    src={c.imageUrl}
                    alt={c.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                    fallbackText={c.name}
                  />
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-neutral-300 bg-white/95 px-3 py-3 text-sm font-bold text-black">
                    {c.name} <ArrowRight className="size-4" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );
      case "trust":
        return (
          <section key={key} data-gsap-reveal className={WRAP}>
            <TrustStrip
              items={(config as TrustSectionConfig).items}
              hotline={hotline}
            />
          </section>
        );
      case "collection_banner": {
        const cfg = config as CollectionBannerConfig;
        const src = cfg.imageUrl || fallbackImage;
        if (!src) return null;
        const title = cfg.headline || "Seasonal Collection";
        return (
          <section
            key={key}
            data-gsap-reveal
            className="relative h-80 w-full sm:h-[420px]"
          >
            <ShopImage
              src={src}
              alt={title}
              fill
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/40 p-6 text-center text-white">
              <h2 className="text-3xl font-black tracking-tight sm:text-5xl">
                {title}
              </h2>
              <Link
                href={cfg.ctaLink || "/shop"}
                className="inline-flex min-h-11 items-center bg-white px-6 text-sm font-bold text-black"
              >
                {cfg.ctaLabel || "Explore Collection"}
              </Link>
            </div>
          </section>
        );
      }
      case "story": {
        const cfg = config as StoryConfig;
        const heading = cfg.heading || "Built in Dhaka. Tested for Daily Wear.";
        return (
          <section key={key} data-gsap-reveal className={WRAP}>
            <div className="grid bg-white md:grid-cols-2">
              <div className="relative min-h-72">
                <ShopImage
                  src={
                    cfg.imageUrl ||
                    fallbackImage ||
                    "/demo/jacket-placeholder.webp"
                  }
                  alt={heading}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </div>
              <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
                <h2 className="text-2xl font-black tracking-tight sm:text-4xl">
                  {heading}
                </h2>
                {cfg.caption && (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {cfg.caption}
                  </p>
                )}
                {!!cfg.stats?.length && (
                  <dl className="flex flex-wrap gap-8">
                    {cfg.stats.slice(0, 3).map((s, i) => (
                      <div key={i}>
                        <dt className="text-xl font-black">{s.value}</dt>
                        <dd className="text-xs text-muted-foreground">
                          {s.label}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                <Link href={cfg.ctaLink || "/about"} className={BUTTON}>
                  {cfg.ctaLabel || "Read Our Story"}
                </Link>
              </div>
            </div>
          </section>
        );
      }
      case "voices":
        if (!home.voices.length) return null;
        return (
          <section key={key} data-gsap-reveal className={WRAP}>
            <Heading title="Customer Voices" />
            <div className="flex flex-wrap gap-3">
              {home.voices.map((v) => (
                <figure
                  key={v.id}
                  className="flex flex-1 basis-72 flex-col gap-3 bg-white p-5"
                >
                  <div
                    className="flex gap-1"
                    aria-label={`${v.rating} out of 5 stars`}
                  >
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star
                        key={i}
                        className={
                          i < v.rating
                            ? "size-4 fill-black"
                            : "size-4 opacity-30"
                        }
                      />
                    ))}
                  </div>
                  <blockquote className="flex-1 text-sm leading-relaxed">
                    “{v.text}”
                  </blockquote>
                  <figcaption className="text-sm font-bold">
                    {v.reviewerName}
                    {v.isVerifiedPurchase && (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        Verified buyer
                      </span>
                    )}
                  </figcaption>
                  <Link
                    href={`/product/${v.product.slug}`}
                    className="flex items-center gap-3 border-t border-border pt-3 text-xs"
                  >
                    <span className="relative size-12 shrink-0">
                      <ShopImage
                        src={v.product.primaryImageUrl}
                        alt={v.product.name}
                        fill
                        sizes="48px"
                      />
                    </span>
                    <span>
                      {v.product.name}
                      <b className="block">
                        {formatBdtPaisa(v.product.basePrice)}
                      </b>
                    </span>
                  </Link>
                </figure>
              ))}
            </div>
          </section>
        );
      case "gallery": {
        const cfg = config as GalleryConfig;
        const items = cfg.items?.length
          ? cfg.items
          : [...home.newArrivals, ...home.bestSellers, ...home.hotDeals]
              .filter(
                (p, i, all) =>
                  p.primaryImageUrl &&
                  all.findIndex((x) => x.id === p.id) === i,
              )
              .slice(0, 4)
              .map((p) => ({
                imageUrl: p.primaryImageUrl || "",
                alt: p.name,
                productSlug: p.slug,
              }));
        if (!items.length) return null;
        return (
          <section key={key} data-gsap-reveal className="w-full">
            <div className={WRAP}>
              <Heading title={cfg.heading || "#WearHefly"} href="/shop" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4">
              {items.map((item, i) => (
                <Link
                  key={i}
                  href={
                    item.productSlug
                      ? `/product/${encodeURIComponent(item.productSlug)}`
                      : "/shop"
                  }
                  className="hefly-card-media relative aspect-square"
                >
                  <ShopImage
                    src={item.imageUrl || null}
                    alt={item.alt || "Hefly lookbook"}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover object-top"
                  />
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroSlider banners={home.banners} brandName={brandName} />
      {/* one gap value controls all section spacing */}
      <div className="flex flex-col gap-8 pt-6 sm:gap-10 sm:pt-8">
        {keys.map(render)}
      </div>
    </GsapHomeEffects>
  );
}
