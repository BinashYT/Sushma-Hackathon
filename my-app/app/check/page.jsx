"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useLanguage } from "@/components/language-provider";
import ReportCard from "@/components/report-card";

export default function CheckPage(){
  const {lang}=useLanguage();const t=lang==="ne";const [query,setQuery]=useState("");const [results,setResults]=useState(null);const [busy,setBusy]=useState(false);
  async function check(e){e.preventDefault();setBusy(true);const supabase=createClient();const {data,error}=await supabase.rpc("search_identifiers",{query:query.trim()});setResults(error?[]:(data||[]));setBusy(false);}
  return <div className="mx-auto max-w-4xl px-4 py-10"><p className="font-bold text-[#DC143C]">{t?"द्रुत सुरक्षा उपकरण":"QUICK SAFETY TOOL"}</p><h1 className="text-3xl font-bold">{t?"लिंक वा नम्बर जाँच्नुहोस्":"Check a link or number"}</h1><form onSubmit={check} className="mt-6 flex gap-2"><input value={query} onChange={e=>setQuery(e.target.value)} required placeholder="980... or example.com" className="min-w-0 flex-1 rounded-full border border-[#DDD3C8] bg-white px-5 py-3"/><button disabled={busy} className="rounded-full bg-[#003893] px-6 py-3 font-bold text-white">{busy?"...":t?"जाँच गर्नुहोस्":"Check"}</button></form>
  {results!==null&&<div className="mt-7">{results.length?<><div className="mb-4 rounded-xl bg-[#FFF1F3] p-4 text-[#A81832]"><b>{t?"ध्यान दिनुहोस्: यो पहिल्यै रिपोर्ट भएको छ।":"Caution: this has already been reported."}</b></div><div className="grid gap-4 md:grid-cols-2">{results.map(r=><ReportCard key={r.id} report={r}/>)}</div></>:<div className="rounded-xl bg-[#E9F7EE] p-5 text-[#287A43]"><b>{t?"हाम्रो समुदाय फिडमा भेटिएन।":"Not found in our community feed."}</b><p className="mt-1 text-sm">{t?"त्यसको मतलब यो सुरक्षित छ भन्ने होइन। सावधानी राख्नुहोस्।":"This does not guarantee it is safe. Stay cautious."}</p></div>}</div>}
  <section className="mt-10 grid gap-4 md:grid-cols-2"><div className="rounded-2xl border border-[#E8DED5] bg-white p-5"><h2 className="font-bold">यसलाई कहिल्यै साझा नगर्नुहोस्</h2><p className="mt-2 text-sm text-[#6D625C]">OTP, PIN, MPIN, बैंक पासवर्ड वा पूर्ण कार्ड नम्बर। Never share OTP or PIN.</p></div><div className="rounded-2xl border border-[#E8DED5] bg-white p-5"><h2 className="font-bold">पहिले रोक्नुहोस्, सोच्नुहोस्</h2><p className="mt-2 text-sm text-[#6D625C]">अज्ञात लिंक खुलाउनुअघि domain जाँच्नुहोस्। जानाजानी urgency नदिनुहोस्।</p></div></section></div>
}
