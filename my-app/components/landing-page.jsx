"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/LanguageProvider";
import ReportCard from "./report-card";
import EmptyState from "./ui/EmptyState";

export default function LandingPage({ reports = [], counts = {} }) {
  const { t } = useT();
  const stats = [
    [counts.warnings || 0, "stats.warnings"],
    [counts.questions || 0, "stats.questions"],
    [counts.volunteers || 0, "stats.volunteers"],
  ];
  const steps = [
    ["01", "how.share", "how.share.desc", "↗"],
    ["02", "how.verify", "how.verify.desc", "✓"],
    ["03", "how.protect", "how.protect.desc", "♡"],
  ];
  const trust = ["trust.volunteers", "trust.anonymous", "trust.cyberbureau", "trust.sponsors"];

  return (
    <div className="overflow-hidden">
      <section className="hero-grid relative border-b border-[#E8DED5]/70">
        <div className="hero-orb hero-orb-one" aria-hidden="true" />
        <div className="hero-orb hero-orb-two" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:min-h-[620px] md:grid-cols-[minmax(0,1.35fr)_380px] md:py-20">
          <div className="hero-enter max-w-3xl">
            <p className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#F2C9D2] bg-white/90 px-4 text-sm font-bold text-[#DC143C] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#DC143C]" />
              {t("hero.eyebrow")}
            </p>
            <h1 className="text-[2.55rem] font-bold leading-[1.12] tracking-tight text-[#003893] sm:text-5xl md:text-[4.25rem]">
              {t("hero.headline")}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-[#5F646B] sm:text-lg sm:leading-8">
              {t("hero.subheadline")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/report/new" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#DC143C] px-6 font-bold text-white shadow-[0_12px_28px_rgba(220,20,60,.18)] transition hover:-translate-y-0.5 hover:bg-[#B80F32]">
                {t("hero.report")}
              </Link>
              <Link href="/ask" className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#BFC9DD] bg-white px-6 font-bold text-[#003893] shadow-sm transition hover:-translate-y-0.5">
                {t("hero.check")}
              </Link>
            </div>
          </div>
          <aside className="hero-enter hero-enter-delay relative hidden overflow-hidden rounded-[28px] border border-[#DCE4F2] bg-white/95 p-6 shadow-[0_22px_50px_rgba(27,63,117,.12)] md:block" aria-label={t("how.title")}>
            <div className="absolute right-0 top-0 h-28 w-28 rounded-bl-[100px] bg-[#EEF3FF]" />
            <p className="relative text-xs font-bold uppercase tracking-[0.14em] text-[#68737F]">{t("how.title")}</p>
            <div className="relative mt-5 space-y-3">
              {steps.map(([number, title, desc, icon]) => (
                <div key={number} className="flex gap-4 rounded-2xl border border-[#E8DED5] bg-white p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#FFF1F3] font-bold text-[#DC143C]">{icon}</span>
                  <div><b className="text-[#003893]">{t(title)}</b><p className="mt-1 text-sm leading-6 text-[#68737F]">{t(desc)}</p></div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="border-y border-[#E8DED5] bg-white" aria-label={t("how.title")}>
        <div className="mx-auto grid max-w-6xl divide-y divide-[#E8DED5] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {steps.map(([number, title, desc]) => (
            <div key={number} className="flex items-center gap-4 px-2 py-5 sm:px-6">
              <span className="text-xs font-bold text-[#DC143C]">{number}</span>
              <div><b className="block text-[#003893]">{t(title)}</b><small className="mt-1 block leading-5 text-[#68737F]">{t(desc)}</small></div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div><p className="mb-2 text-sm font-bold uppercase tracking-[0.14em] text-[#DC143C]">{t("latest.eyebrow")}</p><h2 className="text-2xl font-bold text-[#17253A] sm:text-3xl">{t("latest.title")}</h2></div>
          <Link href="/feed" className="hidden min-h-11 items-center font-bold text-[#003893] underline sm:flex">{t("latest.viewAll")}</Link>
        </div>
        {reports.length ? (
          <div className="grid gap-4 md:grid-cols-3">{reports.slice(0, 3).map(report => <ReportCard key={report.id} report={report} />)}</div>
        ) : (
          <EmptyState title={t("latest.empty")} actionLabel={t("latest.emptyAction")} actionHref="/report/new" />
        )}
      </section>

      <section className="bg-[#EEF3FF]">
        <div className="mx-auto grid max-w-6xl gap-px px-4 py-5 sm:grid-cols-2 lg:grid-cols-4">
          {trust.map(key => (
            <div key={key} className="flex min-h-16 items-center gap-3 rounded-2xl bg-[#EEF3FF] px-3 py-3 text-sm font-bold text-[#003893]">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[#DC143C]" aria-hidden="true">✓</span>
              {t(key)}
            </div>
          ))}
        </div>
      </section>

      <section className="border-b border-[#E8DED5] bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-[#E8DED5] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {stats.map(([value, key]) => (
            <div key={key} className="px-4 py-8 text-center"><b className="block text-3xl text-[#003893]">{value}</b><span className="mt-1 block text-sm text-[#68737F]">{t(key)}</span></div>
          ))}
        </div>
      </section>
    </div>
  );
}
