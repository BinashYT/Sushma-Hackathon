"use client";

import { useRouter, useSearchParams } from "next/navigation";
import ReportCard from "./report-card";
import { useT } from "@/lib/i18n/LanguageProvider";
import EmptyState from "./ui/EmptyState";

const types = ["phishing","spear-phishing","fake job","online shopping","loan app","lottery","impersonation","other"];

export default function FeedClient({ initialReports, error }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useT();
  function update(key, value) {
    const params = new URLSearchParams(searchParams.toString());
    value ? params.set(key,value) : params.delete(key);
    router.push(`/feed?${params.toString()}`);
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.16em] text-[#DC143C]">{t("feed.eyebrow")}</p>
          <h1 className="text-4xl font-bold tracking-tight text-[#003893]">{t("feed.title")}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#68737F]">{t("feed.description")}</p>
        </div>
        <button onClick={() => router.push("/report/new")} className="min-h-12 rounded-full bg-[#DC143C] px-5 font-bold text-white shadow-[0_10px_24px_rgba(220,20,60,.18)]">+ {t("feed.share")}</button>
      </div>
      <div className="mb-7 grid gap-3 rounded-[20px] border border-[#E8DED5] bg-white/90 p-4 shadow-[0_8px_24px_rgba(72,58,45,.05)] backdrop-blur md:grid-cols-[1fr_220px]">
        <input defaultValue={searchParams.get("q") || ""} onBlur={e => update("q",e.target.value)} placeholder={t("feed.search")} className="focus-ring min-h-12 rounded-xl border border-[#DDD3C8] bg-[#FFFDFB] px-4 outline-none"/>
        <select defaultValue={searchParams.get("type") || ""} onChange={e => update("type",e.target.value)} className="focus-ring min-h-12 rounded-xl border border-[#DDD3C8] bg-[#FFFDFB] px-4 outline-none"><option value="">{t("feed.allTypes")}</option>{types.map(type => <option key={type}>{type}</option>)}</select>
      </div>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}
      {initialReports.length ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{initialReports.map(report => <ReportCard key={report.id} report={report}/>)}</div> : <EmptyState title={t("feed.empty")} actionLabel={t("feed.emptyAction")} actionHref="/report/new" />}
    </div>
  );
}
