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

const shareImage = {
  url: "https://www.masjidwatch.com/images/masjid-archive/babri-masjid-color.jpg",
  secureUrl: "https://www.masjidwatch.com/images/masjid-archive/babri-masjid-color.jpg",
  type: "image/jpeg",
  width: 1200,
  height: 800,
  alt: "Babri Masjid in Ayodhya before demolition",
};

export const metadata: Metadata = {
  openGraph: {
    type: "website",
    siteName: "Masjid Watch",
    title: "Masjid Watch Worldwide",
    description: "Explore the worldwide archive of documented mosque destruction, damage, and heritage.",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Masjid Watch Worldwide",
    description: "Explore the worldwide archive of documented mosque destruction, damage, and heritage.",
    images: [shareImage],
  },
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
