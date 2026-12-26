"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useLanguage } from "./language-provider";

const types=["phishing","spear-phishing","fake job","online shopping","loan app","lottery","impersonation","other"];

export default function ReportForm() {
  const router=useRouter(); const {lang}=useLanguage(); const t=lang==="ne";
  const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  async function submit(e){ e.preventDefault(); setBusy(true); setError("");
    const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser();
    if(!user){ setError(t?"पहिले लगइन गर्नुहोस्।":"Please log in first."); setBusy(false); return; }
    const fd=new FormData(e.currentTarget); let screenshot_url=null;
    const file=fd.get("screenshot");
    if(file?.size){ const path=`${user.id}/${Date.now()}-${file.name}`; const {error:up}=await supabase.storage.from("screenshots").upload(path,file,{upsert:false}); if(up){setError(up.message);setBusy(false);return;} const {data}=supabase.storage.from("screenshots").getPublicUrl(path); screenshot_url=data.publicUrl; }
    const anonymous=fd.get("anonymous")==="on";
    const identifiers={phones:fd.get("phones")?.split(",").map(v=>v.trim()).filter(Boolean),urls:fd.get("urls")?.split(",").map(v=>v.trim()).filter(Boolean),handles:fd.get("handles")?.split(",").map(v=>v.trim()).filter(Boolean)};
    const private_token=anonymous?crypto.randomUUID():null;
    const {data,error:insert}=await supabase.from("reports").insert({author_id:anonymous?null:user.id,is_anonymous:anonymous,private_token,title:fd.get("title"),description:fd.get("description"),scam_type:fd.get("scam_type"),scam_method:fd.get("scam_method"),scammer_identifiers:identifiers,screenshot_url}).select("id").single();
    if(insert){setError(insert.message||"Unable to post report");setBusy(false);return;}
    if(anonymous&&private_token) localStorage.setItem(`cc-report-${data.id}`,private_token);
    router.push(`/report/${data.id}`);
  }
  return (
    <form onSubmit={submit} className="grid gap-5 rounded-2xl border border-[#E8DED5] bg-white p-5 md:p-8">
      {error&&<div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <label className="grid gap-2 text-sm font-bold">{t?"शीर्षक":"Title"}<input required name="title" className="rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
      <label className="grid gap-2 text-sm font-bold">{t?"के भएको थियो?":"What happened?"}<textarea required name="description" rows={5} className="rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-bold">{t?"स्क्याम प्रकार":"Scam type"}<select name="scam_type" className="rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal">{types.map(x=><option key={x}>{x}</option>)}</select></label>
        <label className="grid gap-2 text-sm font-bold">{t?"विधि / माध्यम":"Method"}<input name="scam_method" placeholder="SMS / call / app" className="rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="grid gap-2 text-sm font-bold">{t?"फोन नम्बर":"Phone numbers"}<input name="phones" placeholder="980..., 981..." className="rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
        <label className="grid gap-2 text-sm font-bold">URL<input name="urls" placeholder="example.com" className="rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
        <label className="grid gap-2 text-sm font-bold">{t?"सोशल ह्याण्डल":"Social handle"}<input name="handles" placeholder="@name" className="rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
      </div>
      <label className="grid gap-2 text-sm font-bold">{t?"स्क्रिनसट (वैकल्पिक)":"Screenshot (optional)"}<input type="file" accept="image/*" name="screenshot" className="text-sm"/></label>
      <label className="flex items-center gap-3 rounded-xl bg-[#F3EDF4] p-4 text-sm"><input type="checkbox" name="anonymous" className="h-4 w-4"/><span><b>{t?"अज्ञात रूपमा पोस्ट गर्नुहोस्":"Post anonymously"}</b><small className="block text-[#756A73]">{t?"तपाईंको परिचय कुनै प्रयोगकर्तालाई देखिने छैन।":"Your identity will be hidden from all users."}</small></span></label>
      <button disabled={busy} className="rounded-full bg-[#DC143C] px-6 py-3 font-bold text-white disabled:opacity-60">{busy?(t?"पोस्ट हुँदै...":"Posting..."):(t?"चेतावनी प्रकाशित गर्नुहोस्":"Publish warning")}</button>
    </form>
  );
}
