"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function SiteFooter() {
  const { t } = useT();
  return (
    <footer className="mt-16 border-t border-[#E8DED5] bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div><b className="text-[#003893]">{t("brand.name")}</b><p className="mt-2 max-w-sm text-sm leading-6 text-[#6D625C]">{t("footer.description")}</p></div>
        <div className="text-sm"><b>{t("footer.support")}</b><p className="mt-2"><a className="inline-flex min-h-11 items-center underline" href="tel:1145">1145</a></p><a className="block min-h-11 underline" href="https://cyberbureau.gov.np" target="_blank" rel="noreferrer">Cyber Bureau Nepal</a></div>
        <nav className="grid grid-cols-2 content-start gap-2 text-sm md:grid-cols-1" aria-label={t("nav.about")}>
          <Link className="min-h-11 underline" href="/feed">{t("nav.feed")}</Link>
          <Link className="min-h-11 underline" href="/ask">{t("nav.ask")}</Link>
          <Link className="min-h-11 underline" href="/check">{t("nav.check")}</Link>
          <Link className="min-h-11 underline" href="/about">{t("nav.about")}</Link>
        </nav>
        <p className="border-t border-[#E8DED5] pt-5 text-xs leading-5 text-[#7A6A63] md:col-span-3">{t("footer.sponsor")}</p>
      </div>
    </footer>
  );
}
