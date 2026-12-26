"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function SiteHeader() {
  const { lang, setLang, t } = useT();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      setUser(data.user);
      if (data.user) {
        const { data: found } = await supabase
          .from("profiles")
          .select("username,display_name,avatar_url,setup_completed,role")
          .eq("id", data.user.id)
          .maybeSingle();
        setProfile(found);
      }
    });
  }, [supabase]);

  return (
    <header className="glass-header sticky top-0 z-40 border-b border-[#E8DED5]/80">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex min-h-11 items-center gap-2" aria-label={t("brand.name")}>
          <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#003893] shadow-[0_8px_20px_rgba(0,56,147,.16)] text-lg font-bold text-white">चौ</span>
          <span>
            <strong className="block leading-tight text-[#003893]">{t("brand.name")}</strong>
            <small className="block text-xs leading-4 text-[#7A6A63]">{t("brand.tagline")}</small>
          </span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-semibold md:flex">
          <Link className="min-h-11 content-center" href="/feed">{t("nav.feed")}</Link>
          <Link className="min-h-11 content-center" href="/ask">{t("nav.ask")}</Link>
          <Link className="min-h-11 content-center" href="/check">{t("nav.check")}</Link>
          <Link className="min-h-11 content-center" href="/about">{t("nav.about")}</Link>
          {profile && ["volunteer", "admin"].includes(profile.role) && (
            <Link className="min-h-11 content-center text-[#DC143C]" href="/moderation">{profile.role === "admin" ? t("admin.title") : t("admin.volunteerModeration")}</Link>
          )}
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setLang(lang === "ne" ? "en" : "ne")} className="grid min-h-11 min-w-[64px] place-items-center rounded-full border border-[#D8CABC] bg-white px-3 text-xs font-bold" aria-label={lang === "ne" ? t("header.switchEn") : t("header.switchNe")}>
            {lang === "ne" ? "EN" : "नेपा"}
          </button>
          <div className="hidden md:block">
          {user ? (
            <div className="flex items-center gap-2">
              <Link href={profile?.setup_completed && profile.username ? `/profile/${profile.username}` : "/profile/setup"} className="grid h-11 w-11 place-items-center overflow-hidden rounded-full border border-[#D8CABC] bg-white" aria-label={t("profile.view")}>
                {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> : <span className="text-sm font-bold text-[#003893]">{(profile?.display_name || "U").slice(0, 1).toUpperCase()}</span>}
              </Link>
              <button type="button" onClick={() => supabase.auth.signOut().then(() => { setUser(null); setProfile(null); })} className="min-h-11 rounded-full bg-[#003893] px-4 text-xs font-bold text-white">
                {t("auth.logout")}
              </button>
            </div>
          ) : (
            <Link href="/login" className="inline-flex min-h-11 items-center rounded-full bg-[#003893] px-4 text-xs font-bold text-white">{t("auth.login")}</Link>
          )}
          </div>
          <button type="button" onClick={() => setMenuOpen(value => !value)} className="grid h-11 w-11 place-items-center rounded-full border border-[#D8CABC] md:hidden" aria-expanded={menuOpen} aria-label={t("header.menu")}>
            <span className="text-xl" aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="border-t border-[#E8DED5] bg-[#FFF9F3] px-4 py-3 md:hidden">
          <div className="mx-auto grid max-w-6xl gap-1">
            {[["feed","/feed"],["ask","/ask"],["check","/check"],["about","/about"]].map(([key,href]) => (
              <Link key={key} href={href} onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center rounded-xl px-3 font-bold hover:bg-white">{t(`nav.${key}`)}</Link>
            ))}
            {profile && ["volunteer", "admin"].includes(profile.role) && (
              <Link href="/moderation" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center rounded-xl px-3 font-bold text-[#DC143C] hover:bg-white">{profile.role === "admin" ? t("admin.title") : t("admin.volunteerModeration")}</Link>
            )}
            {user && <Link href={profile?.setup_completed && profile.username ? `/profile/${profile.username}` : "/profile/setup"} onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center rounded-xl px-3 font-bold hover:bg-white">{profile?.setup_completed ? t("profile.view") : t("profile.setup")}</Link>}
            <Link href={user ? "#" : "/login"} onClick={event => user && (event.preventDefault(), supabase.auth.signOut().then(() => { setUser(null); setProfile(null); }))} className="mt-2 flex min-h-11 items-center rounded-full bg-[#003893] px-4 font-bold text-white">
              {user ? t("auth.logout") : t("auth.login")}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
