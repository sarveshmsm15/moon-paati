import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { GlobalVoiceHUD } from "@/components/game/GlobalVoiceHUD";

export const metadata: Metadata = {
  title: "MOON PAATI • To the Moon | 2400m 3D Lunar Adventure",
  description:
    "Explore a 2400m × 2400m futuristic lunar universe with 30+ cities, 197 optimized 3D models, interactive cooking, delivery missions, pets, and arcade mini-games.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="bg-black text-white">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Poppins:ital,wght@0,400;0,500;0,600;0,700;0,800;1,800&display=swap"
        />
      </head>
      <body className="font-sans antialiased bg-black text-white min-h-screen overflow-x-hidden">
        <Providers>
          <Header />
          {children}
          <SiteFooter />
          <GlobalVoiceHUD />
          <CookieConsentBanner />
        </Providers>
      </body>
    </html>
  );
}
