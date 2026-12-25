import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";

export const metadata: Metadata = {
  title: "MOON PAATI • Multi-Level Palace of Lunar Dosa & Delight",
  description:
    "Explore South Pole Sector 7 in 3D, stun mischievous aliens, harvest lunar ingredients, and cook legendary dosas with Paati.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
        />
      </head>
      <body className="font-sans antialiased bg-[#0f0f0f] text-white min-h-screen overflow-x-hidden">
        <Providers>
          <Header />
          {children}
          <SiteFooter />
          <CookieConsentBanner />
        </Providers>
      </body>
    </html>
  );
}
