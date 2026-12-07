import type { Metadata } from "next";
import { Cinzel, Noto_Serif_Devanagari, Outfit, Source_Serif_4 } from "next/font/google";
import { Disclaimer } from "@/components/Disclaimer";
import { MobileNav } from "@/components/MobileNav";
import { Providers } from "@/components/Providers";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const display = Cinzel({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const serif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const deva = Noto_Serif_Devanagari({
  variable: "--font-deva",
  subsets: ["devanagari"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://masjidwatch.com"),
  title: {
    default: "Masjid Watch",
    template: "%s · Masjid Watch",
  },
  description:
    "A civic archive of India's masjids — demolished, under notice, at risk, and still standing. Submit a record. Read the heritage essays.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${display.variable} ${serif.variable} ${deva.variable} h-full antialiased`}
    >
      <body className="paper-grain min-h-full">
        <Providers>
          <a className="skip-link" href="#main-content">
            Skip to content
          </a>
          <SiteHeader />
          <Disclaimer />
          <main id="main-content">{children}</main>
          <SiteFooter />
          <MobileNav />
        </Providers>
      </body>
    </html>
  );
}
