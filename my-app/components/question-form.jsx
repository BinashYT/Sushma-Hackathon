"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function QuestionForm(){
  const router=useRouter(); const {t}=useT(); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  async function submit(e){e.preventDefault();const form=e.currentTarget;setBusy(true);const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user){setError(t("ask.loginRequired"));setBusy(false);return;}const fd=new FormData(form);const anon=fd.get("anonymous")==="on";const {data,error}=await supabase.from("questions").insert({author_id:anon?null:user.id,is_anonymous:anon,title:fd.get("title"),body:fd.get("body")}).select("id").single();if(error)setError(error.message);else router.push(`/ask/${data.id}`);setBusy(false);}
  return <form onSubmit={submit} className="grid gap-4 rounded-[14px] border border-[#E8DED5] bg-white p-5 md:p-8">{error&&<div className="rounded-[10px] bg-red-50 p-3 text-sm text-red-700">{error}</div>}<label className="grid gap-2 text-sm font-bold">{t("ask.question")}<input required name="title" className="min-h-12 rounded-[10px] border border-[#DDD3C8] px-4 font-normal"/></label><label className="grid gap-2 text-sm font-bold">{t("ask.details")}<textarea required name="body" rows={4} className="rounded-[10px] border border-[#DDD3C8] px-4 py-3 font-normal"/></label><label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name="anonymous"/> {t("ask.postAnonymous")}</label><button data-icon="＋" disabled={busy} className="button-sunrise min-h-12 px-5 font-bold disabled:opacity-60">{busy?t("ask.posting"):t("ask.submit")}</button></form>
}
