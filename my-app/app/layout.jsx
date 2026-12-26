import "./globals.css";
import { LanguageProvider } from "@/components/language-provider";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

export const metadata = {
  title: "Cyber Chautari | साइबर चौतारी",
  description: "साइबर चौतारी - नेपालका लागि सामुदायिक स्क्याम चेतावनी मंच",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head />
      <body className="min-h-screen bg-[#FFF9F3] text-[#17253A]">
        <LanguageProvider>
          <SiteHeader />
          <main className="min-h-[70vh]">{children}</main>
          <SiteFooter />
        </LanguageProvider>
      </body>
    </html>
  );
}
