"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function AboutPage(){
 const {t}=useT(); const [counts,setCounts]=useState([0,0,0]);
 useEffect(()=>{const supabase=createClient();Promise.all([
  supabase.from("reports").select("*",{count:"exact",head:true}),
  supabase.from("questions").select("*",{count:"exact",head:true}),
  supabase.from("profiles").select("*",{count:"exact",head:true}).in("role",["volunteer","admin"])
 ]).then(([r,q,v])=>setCounts([r.count||0,q.count||0,v.count||0]));},[]);
 return <div className="mx-auto max-w-4xl px-4 py-12"><p className="font-bold text-[#DC143C]">{t("about.eyebrow")}</p><h1 className="mt-2 text-4xl font-bold text-[#003893]">{t("about.title")}</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-[#5F646B]">{t("about.description")}</p><div className="mt-8 grid gap-4 md:grid-cols-3">{[[counts[0],"stats.warnings"],[counts[1],"stats.questions"],[counts[2],"stats.volunteers"]].map(([n,l])=><div key={l} className="rounded-2xl border border-[#E8DED5] bg-white p-6 text-center"><b className="block text-3xl text-[#003893]">{n}</b><span className="text-sm">{t(l)}</span></div>)}</div><div className="mt-8 rounded-2xl border-2 border-[#DC143C] bg-[#FFF1F3] p-6"><h2 className="text-xl font-bold">{t("about.sponsor")}</h2><p className="mt-2 leading-7">{t("about.sponsorDesc")}</p></div></div>
}
