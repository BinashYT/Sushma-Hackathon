"use client";

import Link from "next/link";
import { useLanguage } from "./language-provider";

export default function SiteFooter() {
  const { lang } = useLanguage();
  const t = lang === "ne";
  return (
    <footer className="mt-16 border-t border-[#E8DED5] bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-3">
        <div><b className="text-[#003893]">साइबर चौतारी</b><p className="mt-2 text-sm text-[#6D625C]">{t ? "नेपालका परिवारहरूका लागि साझा चेतावनी मंच।" : "A shared warning space for families in Nepal."}</p></div>
        <div className="text-sm"><b>{t ? "तत्काल सहायता" : "Immediate support"}</b><p className="mt-2"><a className="underline" href="tel:1145">National Emergency? 1145</a></p><a className="mt-1 block underline" href="https://cyberbureau.gov.np" target="_blank">Cyber Bureau Nepal</a></div>
        <div className="text-sm"><Link className="mr-4 underline" href="/about">{t ? "हाम्रो बारे" : "About"}</Link><Link className="underline" href="/moderation">{t ? "मडरेशन" : "Moderation"}</Link></div>
      </div>
    </footer>
  );
}
