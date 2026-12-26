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
  const patterns = [
    ["landing.patternUrgency", "landing.patternUrgencyDesc", "◷"],
    ["landing.patternSecrets", "landing.patternSecretsDesc", "◎"],
    ["landing.patternLinks", "landing.patternLinksDesc", "⌁"],
  ];
  const learnSteps = [
    ["01", "landing.learnStepOne", "landing.learnStepOneDesc"],
    ["02", "landing.learnStepTwo", "landing.learnStepTwoDesc"],
    ["03", "landing.learnStepThree", "landing.learnStepThreeDesc"],
  ];
  const communityPoints = [
    "landing.communityPointOne",
    "landing.communityPointTwo",
    "landing.communityPointThree",
    "landing.communityPointFour",
  ];

  return (
    <div className="overflow-hidden">
      <section className="hero-grid relative border-b border-[#E8DED5]/70">
        <div className="hero-orb hero-orb-one" aria-hidden="true" />
        <div className="hero-orb hero-orb-two" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:min-h-[620px] md:grid-cols-[minmax(0,1.35fr)_380px] md:py-20">
          <div className="hero-enter max-w-3xl">
            <p className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#F2C9D2] bg-white/90 px-4 text-sm font-bold text-[#DC143C] shadow-sm">
              <span className="signal-pulse h-2 w-2 rounded-full bg-[#DC143C]" aria-hidden="true" />
              {t("hero.eyebrow")}
            </p>
            <h1 className="text-[2.55rem] font-bold leading-[1.12] tracking-tight text-[#003893] sm:text-5xl md:text-[4.25rem]">
              {t("hero.headline")}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-[#5F646B] sm:text-lg sm:leading-8">
              {t("hero.subheadline")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/report/new" data-icon="⚑" className="action-link button-sunrise group inline-flex min-h-12 items-center justify-center px-6 font-bold">
                {t("hero.report")} <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
              </Link>
              <Link href="/ask" data-icon="?" className="action-link button-ocean inline-flex min-h-12 items-center justify-center px-6 font-bold">
                {t("hero.check")}
              </Link>
            </div>
          </div>
          <aside className="hero-enter hero-enter-delay relative hidden overflow-hidden rounded-[28px] border border-[#DCE4F2] bg-white/95 p-6 shadow-[0_22px_50px_rgba(27,63,117,.12)] md:block" aria-label={t("how.title")}>
            <div className="absolute right-0 top-0 h-28 w-28 rounded-bl-[100px] bg-[#EEF3FF]" />
            <p className="relative text-xs font-bold uppercase tracking-[0.14em] text-[#68737F]">{t("how.title")}</p>
            <div className="relative mt-5 space-y-3">
              {steps.map(([number, title, desc, icon]) => (
                <div key={number} className="landing-card-hover flex gap-4 rounded-2xl border border-[#E8DED5] bg-white p-4">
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

      <section className="relative mx-auto max-w-6xl px-4 py-16 md:py-20">
        <div className="landing-section-enter grid items-center gap-10 md:grid-cols-[0.85fr_1.15fr]">
          <div className="relative min-h-[390px] overflow-hidden rounded-[30px] border border-[#DCE4F2] bg-[#EEF3FF] p-6 sm:p-8">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#FFF1F3] blur-2xl" />
            <div className="relative">
              <p className="text-sm font-bold text-[#DC143C]">{t("landing.signalEyebrow")}</p>
              <h2 className="mt-3 max-w-md text-3xl font-bold leading-tight text-[#003893] md:text-4xl">{t("landing.signalTitle")}</h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-[#68737F]">{t("landing.signalDesc")}</p>
            </div>
            <div className="relative mt-8 space-y-3">
              {[
                ["landing.signalCardOne", "landing.signalCardOneDesc", "1"],
                ["landing.signalCardTwo", "landing.signalCardTwoDesc", "2"],
                ["landing.signalCardThree", "landing.signalCardThreeDesc", "3"],
              ].map(([title, desc, number], index) => (
                <div key={title} className={`landing-card-hover flex items-center gap-4 rounded-2xl border bg-white p-4 shadow-sm ${index === 1 ? "ml-5" : index === 2 ? "ml-10" : ""}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#003893] text-sm font-bold text-white">{number}</span>
                  <div><b className="block text-sm text-[#17253A]">{t(title)}</b><span className="mt-1 block text-xs text-[#68737F]">{t(desc)}</span></div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.14em] text-[#DC143C]">{t("landing.patternEyebrow")}</p>
            <h2 className="max-w-2xl text-3xl font-bold leading-tight text-[#17253A] md:text-4xl">{t("landing.patternTitle")}</h2>
            <p className="mt-4 max-w-xl leading-7 text-[#68737F]">{t("landing.patternDesc")}</p>
            <div className="mt-7 grid gap-3">
              {patterns.map(([title, desc, icon]) => (
                <article key={title} className="landing-card-hover flex gap-4 rounded-[20px] border border-[#E8DED5] bg-white p-5">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#FFF1F3] text-xl font-bold text-[#DC143C]" aria-hidden="true">{icon}</span>
                  <div><h3 className="font-bold text-[#003893]">{t(title)}</h3><p className="mt-1 text-sm leading-6 text-[#68737F]">{t(desc)}</p></div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#E8DED5] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold leading-tight text-[#17253A] md:text-4xl">{t("landing.learnTitle")}</h2>
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-[#68737F]">{t("landing.learnDesc")}</p>
          </div>
          <div className="relative mt-10 grid gap-4 md:grid-cols-3">
            <div className="absolute left-[16.66%] right-[16.66%] top-10 hidden h-px bg-gradient-to-r from-[#F2C9D2] via-[#003893] to-[#F2C9D2] md:block" />
            {learnSteps.map(([number, title, desc], index) => (
              <article key={number} className="landing-card-hover relative rounded-[24px] border border-[#E8DED5] bg-[#FFFDFB] p-6 text-center">
                <span className="relative z-10 mx-auto grid h-20 w-20 place-items-center rounded-full border-8 border-white bg-[#EEF3FF] text-xl font-bold text-[#003893] shadow-sm">{number}</span>
                <h3 className="mt-5 text-xl font-bold text-[#003893]">{t(title)}</h3>
                <p className="mt-2 text-sm leading-6 text-[#68737F]">{t(desc)}</p>
                {index < 2 && <span className="absolute -right-3 top-1/2 z-20 hidden h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-white text-[#DC143C] md:grid" aria-hidden="true">→</span>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#17253A] text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1fr_420px] md:py-20">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#F5A6B7]">{t("landing.communityEyebrow")}</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-bold leading-tight md:text-4xl">{t("landing.communityTitle")}</h2>
            <p className="mt-5 max-w-xl leading-7 text-[#CBD4E2]">{t("landing.communityDesc")}</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {communityPoints.map(key => (
                <div key={key} className="flex min-h-14 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#DC143C] text-xs" aria-hidden="true">✓</span>
                  {t(key)}
                </div>
              ))}
            </div>
          </div>
          <aside className="relative flex min-h-[300px] items-end overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[#003893] to-[#0B1D38] p-7">
            <div className="absolute right-6 top-6 h-24 w-24 rounded-full border border-white/15">
              <div className="absolute inset-5 rounded-full border border-[#F5A6B7]/40" />
              <div className="absolute inset-10 rounded-full bg-[#DC143C]" />
            </div>
            <blockquote className="relative max-w-sm">
              <span className="mb-5 block font-serif text-5xl leading-none text-[#F5A6B7]" aria-hidden="true">“</span>
              <p className="text-2xl font-bold leading-snug">{t("landing.quote")}</p>
              <footer className="mt-5 text-sm text-[#CBD4E2]">{t("landing.quoteLabel")}</footer>
            </blockquote>
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div><p className="mb-2 text-sm font-bold uppercase tracking-[0.14em] text-[#DC143C]">{t("latest.eyebrow")}</p><h2 className="text-2xl font-bold text-[#17253A] sm:text-3xl">{t("latest.title")}</h2></div>
          <Link href="/feed" className="hidden min-h-11 items-center font-bold text-[#003893] underline sm:flex">{t("latest.viewAll")}</Link>
        </div>
        {reports.length ? (
          <div className="grid gap-4 md:grid-cols-3">{reports.slice(0, 3).map(report => <ReportCard key={report.id} report={report} showAdminControls={false} />)}</div>
        ) : (
          <EmptyState title={t("latest.empty")} actionLabel={t("latest.emptyAction")} actionHref="/report/new" />
        )}
      </section>

      <section className="overflow-hidden border-y border-[#E8DED5] bg-[#EEF3FF] py-4" aria-label={t("landing.patternEyebrow")}>
        <div className="marquee-track">
          {[0, 1].map(copy => (
            <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
              {[t("trust.volunteers"), t("trust.anonymous"), t("trust.cyberbureau"), t("trust.sponsors")].map(key => (
                <span key={`${copy}-${key}`} className="mx-4 flex min-h-10 items-center gap-3 whitespace-nowrap rounded-full border border-white bg-white/70 px-5 text-sm font-bold text-[#003893]">
                  <span className="text-[#DC143C]" aria-hidden="true">◆</span>{key}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="border-b border-[#E8DED5] bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-[#E8DED5] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {stats.map(([value, key]) => (
            <div key={key} className="landing-card-hover px-4 py-8 text-center"><b className="block text-3xl text-[#003893]">{value}</b><span className="mt-1 block text-sm text-[#68737F]">{t(key)}</span></div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#FFF1F3]">
        <div className="hero-orb hero-orb-one" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 text-center md:py-20">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#DC143C]">{t("landing.ctaTitle")}</p>
          <h2 className="mx-auto mt-3 max-w-3xl text-3xl font-bold leading-tight text-[#003893] md:text-5xl">{t("landing.ctaTitle")}</h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-[#68737F]">{t("landing.ctaDesc")}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/report/new" data-icon="＋" className="action-link button-sunrise inline-flex min-h-12 items-center justify-center px-6 font-bold">{t("landing.ctaPrimary")}</Link>
            <Link href="/feed" data-icon="⌁" className="action-link button-ocean inline-flex min-h-12 items-center justify-center px-6 font-bold">{t("landing.ctaSecondary")}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
