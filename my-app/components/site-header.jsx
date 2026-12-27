"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";

const NAV_ITEMS = [
  { key: "feed", href: "/feed" },
  { key: "ask", href: "/ask" },
  { key: "check", href: "/check" },
  { key: "about", href: "/about" },
];

export default function SiteHeader() {
  const { lang, setLang, t } = useT();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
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
        const { count } = await supabase
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("user_id", data.user.id)
          .is("read_at", null);
        setUnreadNotifications(count || 0);
      }
    });
  }, [supabase]);

  useEffect(() => {
    if (!user) return;
    const channelName = `header-notifications-${user.id}-${crypto.randomUUID()}`;
    const channel = supabase.channel(channelName);
    channel.on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${user.id}`,
      }, () => setUnreadNotifications((count) => count + 1))
    channel.on("postgres_changes", {
        event: "UPDATE",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${user.id}`,
      }, () => {
        supabase
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .is("read_at", null)
          .then(({ count }) => setUnreadNotifications(count || 0));
      });
    channel.subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, user]);

  const isStaff = profile && ["volunteer", "admin"].includes(profile.role);
  const profileHref =
    profile?.setup_completed && profile.username
      ? `/profile/${profile.username}`
      : "/profile/setup";

  const isActive = (href) =>
    pathname === href || (href !== "/" && pathname?.startsWith(`${href}/`));

  async function handleSignOut() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setUnreadNotifications(0);
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className="mx-auto max-w-6xl rounded-2xl border border-[#E5DCD2]/90 bg-[#FFFDF9]/85 shadow-[0_8px_30px_rgba(0,56,147,0.08)] backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-3 px-3 sm:px-4">
          {/* Brand */}
          <Link
            href="/"
            className="group flex min-w-0 items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#003893]/40"
            aria-label={t("brand.name")}
          >
            <Image
              src="/cyber-chautari-mark.png"
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-[0_6px_16px_rgba(0,56,147,0.28)] transition-transform duration-200 group-hover:scale-105"
            />
            <span className="min-w-0">
              <strong className="block truncate text-[15px] font-extrabold leading-tight tracking-tight text-[#003893]">
                {t("brand.name")}
              </strong>
              <small className="hidden truncate text-[11px] font-medium leading-4 text-[#7A6A63] sm:block">
                {t("brand.tagline")}
              </small>
            </span>
          </Link>

          {/* Desktop Nav Pill */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 rounded-full border border-[#EAE0D5] bg-[#F6F1EA]/80 p-1 md:flex"
          >
            {NAV_ITEMS.map(({ key, href }) => {
              const active = isActive(href);
              return (
                <Link
                  key={key}
                  href={href}
                  className={`inline-flex h-9 items-center rounded-full px-3.5 text-sm font-semibold transition-all duration-150 ${
                    active
                      ? "bg-white text-[#003893] shadow-[0_2px_8px_rgba(0,56,147,0.1)]"
                      : "text-[#4D423D] hover:bg-white/60 hover:text-[#003893]"
                  }`}
                >
                  {t(`nav.${key}`)}
                </Link>
              );
            })}
            {isStaff && (
              <Link
                href="/moderation"
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-all duration-150 ${
                  isActive("/moderation")
                    ? "bg-[#DC143C] text-white shadow-[0_4px_12px_rgba(220,20,60,0.25)]"
                    : "text-[#C8102E] hover:bg-[#FDE8EC]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive("/moderation") ? "bg-white" : "bg-[#DC143C]"
                  }`}
                />
                {profile.role === "admin"
                  ? t("admin.title")
                  : t("admin.volunteerModeration")}
              </Link>
            )}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Segmented Language Toggle (zero layout shift) */}

            <button
              type="button"
              onClick={() => setLang(lang === "ne" ? "en" : "ne")}
              aria-label={lang === "ne" ? t("header.switchEn") : t("header.switchNe")}
              className="flex h-10 min-w-20 items-center justify-center rounded-full border border-gray-300 bg-white px-3 text-center text-sm font-bold text-[#003893]"
            ><strong>
              {lang === "ne" ? "नेपाली" : "ENGLISH"}</strong>
            </button>


            {/* Desktop Auth */}
            <div className="hidden items-center gap-2 md:flex">
              {user ? (
                <>
                  <Link
                    href="/inbox"
                    aria-label={t("notifications.title")}
                    className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#DFD4C8] bg-white text-[#003893] shadow-sm transition-all hover:border-[#003893]/40 hover:bg-[#EEF3FF]"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                      <path d="M10 21h4" />
                    </svg>
                    {unreadNotifications > 0 && (
                      <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-[#DC143C] px-1 text-[10px] font-extrabold text-white">
                        {unreadNotifications > 99 ? "99+" : unreadNotifications}
                      </span>
                    )}
                  </Link>
                  <Link
                    href={profileHref}
                    aria-label={t("profile.view")}
                    className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-[#EEF3FF] shadow-[0_2px_10px_rgba(0,56,147,0.16)] ring-1 ring-[#D8CABC] transition-transform hover:scale-105"
                  >
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-extrabold text-[#003893]">
                        {(profile?.display_name || "U").slice(0, 1).toUpperCase()}
                      </span>
                    )}
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    
                    className="before:hidden after:hidden inline-flex h-9 items-center justify-center rounded-full border border-[#DFD4C8] bg-white px-3.5 text-xs font-bold text-[#3D3430] transition-colors hover:border-[#DC143C]/40 hover:bg-[#FDE8EC] hover:text-[#A81832]"
                  >
                    {t("auth.logout")}
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="before:hidden after:hidden inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#003893] to-[#0E56C9] px-4 text-xs font-bold text-white shadow-[0_6px_16px_rgba(0,56,147,0.28)] transition-all hover:brightness-110 active:scale-[0.98]"
                >
                  <span>{t("auth.login")}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>

            {/* Mobile Menu Trigger */}
<button
  type="button"
  onClick={() => setMenuOpen((value) => !value)}
  aria-expanded={menuOpen}
  aria-controls="mobile-menu"
  aria-label={menuOpen ? t("header.closeMenu") : t("header.openMenu")}
  className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#DFD4C8] bg-white text-[#003893] transition-colors hover:bg-[#EEF3FF] active:bg-[#DCE6FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003893]/40 focus-visible:ring-offset-2 md:hidden"
>
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {menuOpen ? (
      <path d="M6 6l12 12M18 6L6 18" />
    ) : (
      <path d="M4 7h16M4 12h16M4 17h16" />
    )}
  </svg>
</button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {menuOpen && (
          <nav
            aria-label="Mobile"
            className="border-t border-[#EAE0D5] px-3 pb-3 pt-2 md:hidden"
          >
            <div className="grid gap-1">
              {NAV_ITEMS.map(({ key, href }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={key}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex h-11 items-center rounded-xl px-3.5 text-sm font-bold transition-colors ${
                      active
                        ? "bg-[#EEF3FF] text-[#003893]"
                        : "text-[#3D3430] hover:bg-[#F6F1EA]"
                    }`}
                  >
                    {t(`nav.${key}`)}
                  </Link>
                );
              })}

              {isStaff && (
                <Link
                  href="/moderation"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-bold text-[#C8102E] hover:bg-[#FDE8EC]"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#DC143C]"
                  />
                  {profile.role === "admin"
                    ? t("admin.title")
                    : t("admin.volunteerModeration")}
                </Link>
              )}

              {user && (
                <>
                  <Link
                    href="/inbox"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-11 items-center justify-between rounded-xl px-3.5 text-sm font-bold text-[#3D3430] hover:bg-[#F6F1EA]"
                  >
                    <span>{t("notifications.title")}</span>
                    {unreadNotifications > 0 && (
                      <span className="grid min-h-5 min-w-5 place-items-center rounded-full bg-[#DC143C] px-1 text-[10px] font-extrabold text-white">
                        {unreadNotifications > 99 ? "99+" : unreadNotifications}
                      </span>
                    )}
                  </Link>
                  <Link
                    href={profileHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex h-11 items-center rounded-xl px-3.5 text-sm font-bold text-[#3D3430] hover:bg-[#F6F1EA]"
                  >
                    {profile?.setup_completed
                      ? t("profile.view")
                      : t("profile.setup")}
                  </Link>
                </>
              )}

              {user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="before:hidden after:hidden mt-1.5 flex h-11 w-full items-center justify-center rounded-xl border border-[#E5B8C2] bg-[#FDE8EC] text-sm font-bold text-[#A81832]"
                >
                  {t("auth.logout")}
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="before:hidden after:hidden mt-1.5 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-[#003893] to-[#0E56C9] text-sm font-bold text-white shadow-[0_6px_16px_rgba(0,56,147,0.24)]"
                >
                  <span>{t("auth.login")}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}