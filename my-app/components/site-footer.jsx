"use client";

import Link from "next/link";
import Image from "next/image";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function SiteFooter() {
  const { t } = useT();
  return (
    <footer className="mt-16 overflow-hidden border-t border-[#E8DED5] bg-[#17253A] text-white">
      <div className="relative border-b border-white/10">
        <div className="absolute -left-28 -top-24 h-72 w-72 rounded-full bg-[#003893]/40 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-28 right-[-6rem] h-72 w-72 rounded-full bg-[#DC143C]/20 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 md:py-16">
          <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-[#F5A6B7]">{t("footer.reportToday")}</p>
              <h2 className="max-w-3xl text-3xl font-bold leading-tight md:text-5xl">{t("footer.headline")}</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#CBD4E2] md:text-base">{t("footer.subheadline")}</p>
            </div>
            <Link href="/report/new" data-icon="⚑" className="action-link button-sunrise group inline-flex min-h-14 items-center justify-center gap-1 px-7 font-bold">
              {t("footer.reportAction")} <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 md:py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_.7fr_.8fr_1fr]">
          <div>
            <Link href="/" className="flex min-h-11 items-center gap-3" aria-label={t("brand.name")}>
              <Image
                src="/cyber-chautari-mark-dark.png"
                alt=""
                width={48}
                height={48}
                className="h-12 w-12 rounded-[14px] object-cover shadow-[0_12px_30px_rgba(0,0,0,.18)]"
              />
              <span><strong className="block text-lg">{t("brand.name")}</strong><small className="mt-1 block text-xs text-[#CBD4E2]">{t("brand.tagline")}</small></span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-[#CBD4E2]">{t("footer.description")}</p>
          </div>

          <nav aria-label={t("footer.explore")} className="grid content-start gap-2">
            <b className="mb-2 text-sm text-[#F5A6B7]">{t("footer.explore")}</b>
            <Link className="flex min-h-11 items-center text-sm font-semibold text-[#EEF2F8] transition hover:translate-x-1 hover:text-white" href="/feed">{t("nav.feed")}</Link>
            <Link className="flex min-h-11 items-center text-sm font-semibold text-[#EEF2F8] transition hover:translate-x-1 hover:text-white" href="/ask">{t("nav.ask")}</Link>
            <Link className="flex min-h-11 items-center text-sm font-semibold text-[#EEF2F8] transition hover:translate-x-1 hover:text-white" href="/check">{t("nav.check")}</Link>
            <Link className="flex min-h-11 items-center text-sm font-semibold text-[#EEF2F8] transition hover:translate-x-1 hover:text-white" href="/about">{t("nav.about")}</Link>
          </nav>

          <nav aria-label={t("footer.safety")} className="grid content-start gap-2">
            <b className="mb-2 text-sm text-[#F5A6B7]">{t("footer.safety")}</b>
            <Link className="flex min-h-11 items-center text-sm font-semibold text-[#EEF2F8] transition hover:translate-x-1 hover:text-white" href="/report/new">{t("hero.report")}</Link>
            <Link className="flex min-h-11 items-center text-sm font-semibold text-[#EEF2F8] transition hover:translate-x-1 hover:text-white" href="/ask">{t("hero.check")}</Link>
            <Link className="flex min-h-11 items-center text-sm font-semibold text-[#EEF2F8] transition hover:translate-x-1 hover:text-white" href="/moderation">{t("nav.moderation")}</Link>
          </nav>

          <div>
            <b className="mb-3 block text-sm text-[#F5A6B7]">{t("footer.needHelp")}</b>
            <a href="tel:015319044" className="group flex min-h-16 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 transition hover:border-white/20 hover:bg-white/[0.07]">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#DC143C] text-lg" aria-hidden="true">☎</span>
              <span><small className="block text-xs text-[#CBD4E2]">{t("footer.helplineText")}</small><strong className="mt-1 block text-lg">01-5319044</strong></span>
            </a>
            <a href="https://cyberbureau.gov.np" target="_blank" rel="noreferrer" className="mt-3 flex min-h-11 items-center text-sm font-semibold text-[#EEF2F8] underline decoration-[#F5A6B7]/40 underline-offset-4 hover:text-white">
              {t("footer.cyberHelp")} <span className="ml-2" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="mt-10 grid gap-4 border-t border-white/10 pt-6 text-xs leading-5 text-[#CBD4E2] md:grid-cols-[1fr_auto] md:items-center">
          <p>© 2026 {t("footer.copyright")}. {t("footer.sponsor")}</p>
          <div className="flex flex-wrap gap-5">
            <Link className="min-h-11 content-center hover:text-white" href="/about">{t("nav.about")}</Link>
            <Link className="min-h-11 content-center hover:text-white" href="/terms">Terms</Link>
            <button
              type="button"
              data-icon=""
              onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))}
              className="before:hidden min-h-11 border-0 bg-transparent p-0 text-xs text-[#CBD4E2] shadow-none hover:text-white"
            >
              {t("cookies.settings")}
            </button>
            <a className="min-h-11 content-center hover:text-white" href="https://cyberbureau.gov.np" target="_blank" rel="noreferrer">Cyber Bureau Nepal</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
