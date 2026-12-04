import type { Metadata } from "next";
import { Orbitron, Roboto } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { Ev2SvgDefs } from "@/components/ui/Ev2SvgDefs";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
});

export const metadata: Metadata = {
  title: "MOON PAATI | Official 3D Lunar Adventure",
  description:
    "Suit up and feed the Moon! Explore the South Pole lunar base, harvest hydroponic crops, dodge alien patrols, and cook with Paati in 3D.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${orbitron.variable} ${roboto.variable} loaded`}>
      <body className="font-sans antialiased bg-[#000015] text-white min-h-screen overflow-x-hidden">
        <Providers>
          <Ev2SvgDefs />
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  );
}
