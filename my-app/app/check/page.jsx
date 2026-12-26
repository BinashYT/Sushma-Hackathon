"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";
import ReportCard from "@/components/report-card";

export default function CheckPage(){
  const {t}=useT();const [query,setQuery]=useState("");const [results,setResults]=useState(null);const [busy,setBusy]=useState(false);
  async function check(e){e.preventDefault();setBusy(true);const supabase=createClient();const {data,error}=await supabase.rpc("search_identifiers",{query:query.trim()});setResults(error?[]:(data||[]));setBusy(false);}
  return <div className="mx-auto max-w-4xl px-4 py-10"><p className="font-bold text-[#DC143C]">{t("check.eyebrow")}</p><h1 className="text-3xl font-bold">{t("check.title")}</h1><form onSubmit={check} className="mt-6 flex gap-2"><input value={query} onChange={e=>setQuery(e.target.value)} required placeholder={t("check.placeholder")} className="min-h-12 min-w-0 flex-1 rounded-full border border-[#DDD3C8] bg-white px-5"/><button disabled={busy} className="min-h-12 rounded-full bg-[#003893] px-6 font-bold text-white disabled:opacity-60">{busy?t("check.loading"):t("check.button")}</button></form>
  {results!==null&&<div className="mt-7">{results.length?<><div className="mb-4 rounded-xl bg-[#FFF1F3] p-4 text-[#A81832]"><b>{t("check.caution")}</b></div><div className="grid gap-4 md:grid-cols-2">{results.map(r=><ReportCard key={r.id} report={r}/>)}</div></>:<div className="rounded-xl bg-[#E9F7EE] p-5 text-[#287A43]"><b>{t("check.notFound")}</b><p className="mt-1 text-sm">{t("check.notSafe")}</p></div>}</div>}
  <section className="mt-10 grid gap-4 md:grid-cols-2"><div className="rounded-2xl border border-[#E8DED5] bg-white p-5"><h2 className="font-bold">{t("check.neverShare")}</h2><p className="mt-2 text-sm leading-6 text-[#6D625C]">{t("check.neverShareDesc")}</p></div><div className="rounded-2xl border border-[#E8DED5] bg-white p-5"><h2 className="font-bold">{t("check.pause")}</h2><p className="mt-2 text-sm leading-6 text-[#6D625C]">{t("check.pauseDesc")}</p></div></section></div>
}
