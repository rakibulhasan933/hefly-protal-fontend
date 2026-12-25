import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { GsapHomeEffects } from "@/components/home/gsap-home-effects";
import { HeroSlider } from "@/components/home/hero-slider";
import { HotDealsCountdown } from "@/components/home/hot-deals-countdown";
import { ProductCard } from "@/components/shop/product-card";
import { fetchHomeContent, fetchPublicSettings } from "@/lib/api";
import {
  formatBdtPaisa,
  HOMEPAGE_SECTION_KEYS,
  type GalleryConfig,
  type HomepageSectionKey,
  type TrustSectionConfig,
} from "@/lib/contracts";
import { TrustStrip } from "@/components/home/trust-strip";

export const revalidate = 60;

const WRAP = "mx-auto w-full max-w-[1320px] px-3 sm:px-5";
const GRID = "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4";

function Heading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4 border-b border-black/15 pb-3">
      <h2 className="text-xl font-black tracking-tight text-black sm:text-3xl">
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          prefetch={false}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-black/15 bg-white px-4 text-xs font-extrabold uppercase tracking-wider text-black transition-colors hover:border-black hover:bg-black hover:text-white"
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

  const products = (
    key: string,
    title: string,
    href: string,
    list: typeof home.newArrivals,
    prioritizeFirstTwo = false,
  ) =>
    list.length === 0 ? null : (
      <section key={key} data-gsap-reveal className={WRAP}>
        <Heading title={title} href={href} />
        <div className={GRID}>
          {list.slice(0, 8).map((p, idx) => (
            <ProductCard
              key={p.id}
              product={p}
              priority={prioritizeFirstTwo && idx < 2}
            />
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
          false,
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
          <section key={key} data-gsap-reveal className={WRAP}>
            <Heading title="Hot Deals" href="/shop?sort=biggest_discount" />
            <HotDealsCountdown
              targetIso={
                home.hotDeals.find((p) => p.hotDealEndsAt)?.hotDealEndsAt ??
                null
              }
            />
            <div className={GRID}>
              {home.hotDeals.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        );
      case "categories":
        if (!home.categories.length) return null;
        return (
          <section key={key} data-gsap-reveal className={WRAP}>
            <Heading title="Shop by Category" />
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {home.categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/shop?category=${encodeURIComponent(c.slug)}`}
                  prefetch={false}
                  className="group rounded-2xl border border-black/15 bg-white p-2 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white transition-all duration-300 hover:-translate-y-0.5 hover:border-black hover:shadow-[0_16px_34px_-12px_rgba(0,0,0,0.18)]"
                >
                  <div className="relative h-48 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50 sm:h-64">
                    {c.imageUrl ? (
                      <Image
                        src={c.imageUrl}
                        alt={c.name}
                        fill
                        quality={70}
                        loading="lazy"
                        decoding="async"
                        sizes="(max-width: 640px) 46vw, 25vw"
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-background text-xs font-extrabold uppercase tracking-widest text-muted-foreground">
                        {c.name}
                      </div>
                    )}
                  </div>
                  <span className="mt-2 flex items-center justify-between px-1.5 py-1 text-sm font-extrabold text-black">
                    <span>{c.name}</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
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
      case "voices":
        if (!home.voices.length) return null;
        return (
          <section key={key} data-gsap-reveal className={WRAP}>
            <Heading title="Customer Voices" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {home.voices.map((v) => (
                <figure
                  key={v.id}
                  className="flex flex-col gap-3 rounded-2xl border border-black/15 bg-white p-5 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white"
                >
                  <div
                    className="flex gap-1"
                    role="img"
                    aria-label={`${v.rating} out of 5 stars`}
                  >
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star
                        key={i}
                        className={
                          i < v.rating
                            ? "size-4 fill-black text-black"
                            : "size-4 text-neutral-300"
                        }
                      />
                    ))}
                  </div>
                  <blockquote className="flex-1 text-sm leading-relaxed text-black">
                    “{v.text}”
                  </blockquote>
                  <figcaption className="text-sm font-bold text-black">
                    {v.reviewerName}
                    {v.isVerifiedPurchase && (
                      <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Verified buyer
                      </span>
                    )}
                  </figcaption>
                  <Link
                    href={`/product/${v.product.slug}`}
                    prefetch={false}
                    className="flex items-center gap-3 border-t border-black/10 pt-3 text-xs hover:underline"
                  >
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
                      {v.product.primaryImageUrl ? (
                        <Image
                          src={v.product.primaryImageUrl}
                          alt={v.product.name}
                          fill
                          quality={65}
                          loading="lazy"
                          decoding="async"
                          sizes="48px"
                          className="object-cover object-top"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-[10px] font-bold text-neutral-500">
                          Hefly
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-black">
                        {v.product.name}
                      </span>
                      <b className="block text-black tabular-nums">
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
          <section key={key} data-gsap-reveal className={WRAP}>
            <Heading title={cfg.heading || "#WearHefly"} href="/shop" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {items.map((item, i) => (
                <Link
                  key={i}
                  prefetch={false}
                  href={
                    item.productSlug
                      ? `/product/${encodeURIComponent(item.productSlug)}`
                      : "/shop"
                  }
                  className="rounded-2xl border border-black/15 bg-white p-2 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white transition-all duration-300 hover:-translate-y-0.5 hover:border-black hover:shadow-[0_16px_34px_-12px_rgba(0,0,0,0.18)]"
                >
                  <div className="hefly-card-media relative aspect-square overflow-hidden rounded-lg border border-neutral-100 bg-neutral-50">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.alt || "Hefly lookbook"}
                        fill
                        quality={70}
                        loading="lazy"
                        decoding="async"
                        sizes="(max-width: 640px) 46vw, 25vw"
                        className="object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-background text-xs font-extrabold uppercase tracking-widest text-muted-foreground">
                        Hefly
                      </div>
                    )}
                  </div>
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
      <div className="flex flex-col gap-10 pt-8 pb-10 sm:gap-14 sm:pt-10">
        {keys.map(render)}
      </div>
    </GsapHomeEffects>
  );
}
