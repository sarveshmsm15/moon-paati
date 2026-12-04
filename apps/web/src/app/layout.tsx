import type { Metadata } from "next";
import { Cinzel, Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-condensed",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "MOON PAATI | Official 3D Lunar Adventure & Co-op Cooking Game",
  description:
    "Explore the lunar settlement, forage cosmic ingredients, cook traditional South Indian dishes with Paati, and team up in 2-player co-op.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${barlowCondensed.variable} ${inter.variable}`}>
      <body className="font-sans antialiased bg-[#070B14] text-[#F4EFE6] min-h-screen">
        <Providers>
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  );
}
