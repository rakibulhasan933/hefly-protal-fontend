import type { Metadata } from "next";
import { Archivo, Bodoni_Moda, Cormorant_Garamond } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { AiAssistantLoader } from "@/components/layout/ai-assistant-loader";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { Navbar } from "@/components/layout/navbar";
import { WhatsappFab } from "@/components/layout/whatsapp-fab";
import { AppProviders } from "@/components/providers/app-providers";
import { TrackingScripts } from "@/components/providers/tracking-scripts";
import { fetchPublicCategories, fetchPublicSettings } from "@/lib/api";
import "./globals.css";

const brandFont = Bodoni_Moda({
  variable: "--font-brand",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});
const archivo = Archivo({
  variable: "--font-sans",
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

export async function generateMetadata(): Promise<Metadata> {
  const publicSettings = await fetchPublicSettings();
  const siteVerification =
    publicSettings.tracking?.googleSiteVerification?.trim() || undefined;

  return {
    title: {
      default: "Hefly — Premium Clothing",
      template: "%s | Hefly",
    },
    description:
      "Premium clothing in Bangladesh. Cash on Delivery and fast nationwide delivery.",
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    ),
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

  return (
    <html
      lang="en"
      className={`${archivo.variable} ${brandFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <AppProviders publicSettings={publicSettings}>
          <Navbar
            categories={categories}
            brandName={publicSettings.shopContact.brandName}
          />
          <main className="flex-1">{children}</main>
          <Footer publicSettings={publicSettings} categories={categories} />
          <MobileBottomNav />
          <AiAssistantLoader enabled={publicSettings.aiAssistantEnabled} />
          <WhatsappFab
            whatsappNumber={publicSettings.shopContact.whatsappNumber}
            whatsappUrl={publicSettings.shopContact.whatsappUrl}
          />
          <TrackingScripts tracking={publicSettings.tracking} />
        </AppProviders>
      </body>
    </html>
  );
}
