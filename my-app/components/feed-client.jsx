"use client";

import { useRouter, useSearchParams } from "next/navigation";
import ReportCard from "./report-card";
import { useLanguage } from "./language-provider";

const types = ["phishing","spear-phishing","fake job","online shopping","loan app","lottery","impersonation","other"];

export default function FeedClient({ initialReports, error }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLanguage();
  const t = lang === "ne";
  function update(key, value) {
    const params = new URLSearchParams(searchParams.toString());
    value ? params.set(key,value) : params.delete(key);
    router.push(`/feed?${params.toString()}`);
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-7"><p className="font-bold text-[#DC143C]">{t ? "सामुदायिक चेतावनी" : "Community warnings"}</p><h1 className="text-3xl font-bold">{t ? "स्क्याम फिड" : "Scam feed"}</h1></div>
      <div className="mb-6 grid gap-3 rounded-2xl border border-[#E8DED5] bg-white p-4 md:grid-cols-[1fr_220px]">
        <input defaultValue={searchParams.get("q") || ""} onBlur={e => update("q",e.target.value)} placeholder={t ? "शब्द वा नम्बर खोज्नुहोस्" : "Search words or number"} className="rounded-xl border border-[#DDD3C8] px-4 py-3"/>
        <select defaultValue={searchParams.get("type") || ""} onChange={e => update("type",e.target.value)} className="rounded-xl border border-[#DDD3C8] px-4 py-3"><option value="">सबै / All types</option>{types.map(type => <option key={type}>{type}</option>)}</select>
      </div>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}
      {initialReports.length ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{initialReports.map(report => <ReportCard key={report.id} report={report}/>)}</div> : <div className="rounded-2xl border border-dashed border-[#D8CABC] p-12 text-center text-[#7A6A63]">{t ? "कुनै चेतावनी भेटिएन।" : "No warnings found."}</div>}
    </div>
  );
}
