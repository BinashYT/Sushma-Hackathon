import "./globals.css";
import localFont from "next/font/local";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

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

export const metadata = {
  title: "Cyber Chautari | साइबर चौतारी",
  description: "साइबर चौतारी - नेपालका लागि सामुदायिक स्क्याम चेतावनी मंच",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ne" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var l=localStorage.getItem("cyber-chautari-language");l=l==="en"?"en":"ne";document.documentElement.lang=l;document.documentElement.dataset.language=l;}catch(e){document.documentElement.lang="ne";document.documentElement.dataset.language="ne";}})();`,
          }}
        />
      </head>
      <body className={`${notoDevanagari.variable} min-h-screen bg-[#FFF9F3] text-[#17253A]`}>
        <LanguageProvider>
          <div className="site-shell">
            <SiteHeader />
            <main className="min-h-[70vh]">{children}</main>
            <SiteFooter />
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
