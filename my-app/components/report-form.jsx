"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";

const types=["phishing","spear-phishing","fake job","online shopping","loan app","lottery","impersonation","other"];

export default function ReportForm() {
  const router=useRouter(); const {t}=useT();
  const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  const [shareLocation,setShareLocation]=useState(false);
  const [locationStatus,setLocationStatus]=useState("");

  async function getCoarseLocation() {
    if (!navigator.geolocation) {
      setLocationStatus(t("report.locationUnavailable"));
      return null;
    }
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        }),
        () => {
          setLocationStatus(t("report.locationDenied"));
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      );
    });
  }

  async function submit(e){
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true); setError("");
    const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser();
    if(!user){ setError(t("ask.loginRequired")); setBusy(false); return; }
    const fd=new FormData(form); let screenshot_url=null;
    const file=fd.get("screenshot");
    if(file?.size){ const path=`${user.id}/${Date.now()}-${file.name}`; const {error:up}=await supabase.storage.from("screenshots").upload(path,file,{upsert:false}); if(up){setError(up.message);setBusy(false);return;} const {data}=supabase.storage.from("screenshots").getPublicUrl(path); screenshot_url=data.publicUrl; }
    const anonymous=fd.get("anonymous")==="on";
    const identifiers={phones:fd.get("phones")?.split(",").map(v=>v.trim()).filter(Boolean),urls:fd.get("urls")?.split(",").map(v=>v.trim()).filter(Boolean),handles:fd.get("handles")?.split(",").map(v=>v.trim()).filter(Boolean)};
    const private_token=anonymous?crypto.randomUUID():null;
    const {data,error:insertError}=await supabase.from("reports").insert({author_id:anonymous?null:user.id,is_anonymous:anonymous,private_token,title:fd.get("title"),description:fd.get("description"),scam_type:fd.get("scam_type"),scam_method:fd.get("scam_method"),scammer_identifiers:identifiers,screenshot_url}).select("id").single();
    if(insertError){setError(insertError.message||t("report.unable"));setBusy(false);return;}
    if (shareLocation) {
      const location = await getCoarseLocation();
      if (location) {
        await supabase.rpc("add_report_location", {
          p_report_id: data.id,
          p_private_token: private_token,
          p_latitude: location.latitude,
          p_longitude: location.longitude,
          p_accuracy_m: location.accuracy,
        });
      }
    }
    if(anonymous&&private_token) localStorage.setItem(`cc-report-${data.id}`,private_token);
    router.push(`/report/${data.id}`);
  }
  return (
    <form onSubmit={submit} className="grid gap-5 rounded-2xl border border-[#E8DED5] bg-white p-5 md:p-8">
      {error&&<div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <label className="grid gap-2 text-sm font-bold">{t("report.title")}<input required name="title" className="min-h-12 rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
      <label className="grid gap-2 text-sm font-bold">{t("report.whatHappened")}<textarea required name="description" rows={5} className="rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-bold">{t("report.type")}<select name="scam_type" className="min-h-12 rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal">{types.map(x=><option key={x}>{x}</option>)}</select></label>
        <label className="grid gap-2 text-sm font-bold">{t("report.method")}<input name="scam_method" placeholder={t("report.methodPlaceholder")} className="min-h-12 rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="grid gap-2 text-sm font-bold">{t("report.phone")}<input name="phones" placeholder="980..., 981..." className="min-h-12 rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
        <label className="grid gap-2 text-sm font-bold">{t("report.url")}<input name="urls" placeholder="example.com" className="min-h-12 rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
        <label className="grid gap-2 text-sm font-bold">{t("report.handle")}<input name="handles" placeholder="@name" className="min-h-12 rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label>
      </div>
      <label className="grid gap-2 text-sm font-bold">{t("report.screenshot")}<input type="file" accept="image/*" name="screenshot" className="min-h-12 text-sm"/></label>
      <label className="flex items-center gap-3 rounded-xl bg-[#F3EDF4] p-4 text-sm"><input type="checkbox" name="anonymous" className="h-4 w-4"/><span><b>{t("report.postAnonymous")}</b><small className="block text-[#756A73]">{t("report.anonymousDesc")}</small></span></label>
      <label className="flex items-center gap-3 rounded-xl border border-[#DDE5F2] bg-[#F7F9FD] p-4 text-sm">
        <input type="checkbox" checked={shareLocation} onChange={(event)=>{setShareLocation(event.target.checked);setLocationStatus("");}} className="h-4 w-4"/>
        <span><b>{t("report.locationShare")}</b><small className="block text-[#756A73]">{t("report.locationDesc")}</small>{locationStatus&&<small className="mt-1 block font-semibold text-[#A81832]">{locationStatus}</small>}</span>
      </label>
      <button data-icon="⚑" disabled={busy} className="button-sunrise min-h-12 px-6 font-bold disabled:opacity-60">{busy?t("report.posting"):t("report.publish")}</button>
    </form>
  );
}
