import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";

export const metadata: Metadata = {
  title: "MOON PAATI | Gold-Standard 3D Lunar Adventure",
  description:
    "It's only fun if you're winning! Explore the South Pole lunar base in 3D, stun alien patrols, collect ingredients, and cook with Paati.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="font-sans antialiased bg-[#E61A66] text-[#FFFFF5] min-h-screen overflow-x-hidden">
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
