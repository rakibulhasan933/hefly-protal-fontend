import type { Metadata } from "next";
import {
  Archivo,
  Cormorant_Garamond,
  Noto_Sans_Bengali,
} from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { AiAssistantLoader } from "@/components/layout/ai-assistant-loader";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { Navbar } from "@/components/layout/navbar";
import { WhatsappFab } from "@/components/layout/whatsapp-fab";
import { AppProviders } from "@/components/providers/app-providers";
import { TrackingScripts } from "@/components/providers/tracking-scripts";
import { fetchPublicCategories, fetchPublicSettings } from "@/lib/api";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-brand",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

// Archivo (and most Latin fonts) have no Bengali Taka sign (৳). Loading the
// Bengali subset guarantees prices render everywhere, including print/PDF.
const notoSansBengali = Noto_Sans_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const publicSettings = await fetchPublicSettings();
  const siteVerification =
    publicSettings.tracking?.googleSiteVerification?.trim() || undefined;
  const siteName =
    publicSettings.brand?.siteName?.trim() ||
    publicSettings.shopContact.brandName ||
    "HeFly";
  const tagline =
    publicSettings.brand?.siteTagline?.trim() ||
    "Premium clothing in Bangladesh. Cash on Delivery and fast nationwide delivery.";
  const faviconUrl =
    publicSettings.brand?.faviconUrl?.trim() || "/brand/favicon-32.png";
  const ogImageUrl =
    publicSettings.brand?.ogImageUrl?.trim() || "/brand/social-1080.png";

  return {
    title: {
      default: `${siteName} — Premium Clothing`,
      template: `%s | ${siteName}`,
    },
    description: tagline,
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    ),
    icons: {
      icon: faviconUrl,
      apple: "/brand/icon-192.png",
    },
    openGraph: {
      title: `${siteName} — Premium Clothing`,
      description: tagline,
      images: [{ url: ogImageUrl }],
    },
    ...(siteVerification ? { verification: { google: siteVerification } } : {}),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [publicSettings, categories] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicCategories(),
  ]);

  const brandName =
    publicSettings.brand?.siteName || publicSettings.shopContact.brandName;

  return (
    <html
      lang="en"
      className={`${archivo.variable} ${cormorantGaramond.variable} ${notoSansBengali.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#cde3fe] text-black font-sans">
        <AppProviders publicSettings={publicSettings}>
          <Navbar
            categories={categories}
            brandName={brandName}
            brand={publicSettings.brand}
          />
          <main className="flex-1 bg-[#cde3fe]">{children}</main>
          <Footer publicSettings={publicSettings} categories={categories} />
          <MobileBottomNav />
          <div className="no-print">
            <AiAssistantLoader enabled={publicSettings.aiAssistantEnabled} />
            <WhatsappFab
              whatsappNumber={publicSettings.shopContact.whatsappNumber}
              whatsappUrl={publicSettings.shopContact.whatsappUrl}
            />
          </div>
          <TrackingScripts tracking={publicSettings.tracking} />
        </AppProviders>
      </body>
    </html>
  );
}
