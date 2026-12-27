import "./globals.css";
import "leaflet/dist/leaflet.css";
import { Suspense } from "react";
import localFont from "next/font/local";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import CookieConsent from "@/components/cookie-consent";

const notoDevanagari = localFont({
  src: [
    { path: "../public/fonts/NotoSansDevanagari-400.ttf", weight: "400", style: "normal" },
    { path: "../public/fonts/NotoSansDevanagari-500.ttf", weight: "500", style: "normal" },
    { path: "../public/fonts/NotoSansDevanagari-600.ttf", weight: "600", style: "normal" },
    { path: "../public/fonts/NotoSansDevanagari-700.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-noto-devanagari",
  display: "swap",
});

const plusJakartaSans = localFont({
  src: [
    { path: "../public/fonts/PlusJakartaSans-400.ttf", weight: "400", style: "normal" },
    { path: "../public/fonts/PlusJakartaSans-500.ttf", weight: "500", style: "normal" },
    { path: "../public/fonts/PlusJakartaSans-600.ttf", weight: "600", style: "normal" },
    { path: "../public/fonts/PlusJakartaSans-700.ttf", weight: "700", style: "normal" },
    { path: "../public/fonts/PlusJakartaSans-800.ttf", weight: "800", style: "normal" },
  ],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Cyber Chautari | साइबर चौतारी",
  description: "साइबर चौतारी - नेपालका लागि सामुदायिक स्क्याम चेतावनी मंच",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48 64x64 128x128 256x256" },
      { url: "/cyber-chautari-mark.png", type: "image/png", sizes: "768x768" },
    ],
    apple: "/cyber-chautari-mark.png",
  },
  openGraph: {
    title: "Cyber Chautari | साइबर चौतारी",
    description: "साइबर चौतारी - नेपालका लागि सामुदायिक स्क्याम चेतावनी मंच",
    images: [{ url: "/cyber-chautari-logo.png", width: 2172, height: 724, alt: "Cyber Chautari" }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ne" suppressHydrationWarning>
      <head />
      <body className={`${notoDevanagari.variable} ${plusJakartaSans.variable} min-h-screen bg-[#FFF9F3] text-[#17253A]`}>
        <LanguageProvider>
          <div className="site-shell">
            <Suspense fallback={<div className="h-[76px]" aria-hidden="true" />}>
              <SiteHeader />
            </Suspense>
            <main className="min-h-[70vh]">{children}</main>
            <SiteFooter />
            <CookieConsent />
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
