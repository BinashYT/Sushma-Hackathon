"use client";

import ReportActions from "./report-actions";
import { useT } from "@/lib/i18n/LanguageProvider";
import Badge from "./ui/Badge";

export default function ReportDetailView({ report, comments }) {
  const { t } = useT();
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-14">
      <article className="mb-6 overflow-hidden rounded-[24px] border border-[#E8DED5] bg-white shadow-[0_14px_36px_rgba(72,58,45,.07)]">
        <div className="h-1.5 bg-gradient-to-r from-[#DC143C] via-[#DC143C] to-[#003893]" />
        <div className="p-6 md:p-8">
          <div className="mb-4 flex flex-wrap gap-2">
            <Badge tone="type">{report.scam_type}</Badge>
            {report.status === "verified" && <Badge tone="verified">✓ {t("badge.verified")}</Badge>}
            {report.is_anonymous && <Badge tone="anonymous">{t("badge.anonymous")}</Badge>}
          </div>
          <h1 className="text-3xl font-bold leading-tight text-[#17253A] md:text-4xl">{report.title}</h1>
          <p className="mt-5 whitespace-pre-wrap text-[15px] leading-8 text-[#5F646B]">{report.description}</p>
          {report.scam_method && <p className="mt-4 text-sm"><b>{t("report.methodLabel")}:</b> {report.scam_method}</p>}
          {report.screenshot_url && <img src={report.screenshot_url} alt={t("report.screenshotAlt")} className="mt-5 max-h-96 rounded-xl border object-contain" />}
          {report.scammer_identifiers && Object.keys(report.scammer_identifiers).length > 0 && (
            <div className="mt-5 rounded-xl bg-[#FFF1F3] p-4 text-sm"><b>{t("report.identifiers")}</b><pre className="mt-2 whitespace-pre-wrap">{JSON.stringify(report.scammer_identifiers, null, 2)}</pre></div>
          )}
          <p className="mt-5 text-sm font-bold text-[#DC143C]">{t("report.count")}: {report.me_too_count || 0}</p>
        </div>
      </article>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#DCE4F2] bg-[#EEF3FF] p-5">
        <div><b className="text-[#003893]">{t("report.actionTitle")}</b><p className="mt-1 text-sm text-[#68737F]">{t("report.actionDesc")}</p></div>
        <div className="flex gap-3"><a href="https://cyberbureau.gov.np" target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center rounded-full bg-[#003893] px-4 text-sm font-bold text-white">{t("report.official")}</a><a className="inline-flex min-h-12 items-center rounded-full border border-[#BAC7DD] px-4 text-sm font-bold text-[#003893]" href="tel:1145">{t("report.helpline")}</a></div>
      </div>
      <ReportActions report={report} comments={comments || []} />
    </div>
  );
}
