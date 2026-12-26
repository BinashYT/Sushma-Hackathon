"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useLanguage } from "./language-provider";

export default function SiteHeader() {
  const { lang, setLang } = useLanguage();
  const [user, setUser] = useState(null);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, [supabase]);

  const t = lang === "ne";
  return (
    <header className="sticky top-0 z-40 border-b border-[#E8DED5] bg-[#FFF9F3]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#DC143C] text-lg font-bold text-white">चौ</span>
          <span>
            <strong className="block leading-tight text-[#003893]">{t ? "साइबर चौतारी" : "Cyber Chautari"}</strong>
            <small className="text-xs text-[#7A6A63]">{t ? "साथै सुरक्षित" : "Safer together"}</small>
          </span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-semibold md:flex">
          <Link href="/feed">{t ? "फिड" : "Feed"}</Link>
          <Link href="/ask">{t ? "प्रश्न सोध्नुहोस्" : "Ask"}</Link>
          <Link href="/check">{t ? "जाँच गर्नुहोस्" : "Check"}</Link>
          <Link href="/about">{t ? "हाम्रो बारे" : "About"}</Link>
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={() => setLang(lang === "ne" ? "en" : "ne")} className="rounded-full border border-[#D8CABC] px-3 py-1 text-xs font-bold">
            {lang === "ne" ? "EN" : "ने"}
          </button>
          {user ? (
            <button onClick={() => supabase.auth.signOut().then(() => setUser(null))} className="rounded-full bg-[#003893] px-3 py-2 text-xs font-bold text-white">
              {t ? "बाहिर" : "Sign out"}
            </button>
          ) : (
            <Link href="/login" className="rounded-full bg-[#003893] px-3 py-2 text-xs font-bold text-white">{t ? "लगइन" : "Log in"}</Link>
          )}
        </div>
      </div>
    </header>
  );
}
