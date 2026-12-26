"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useLanguage } from "./language-provider";

export default function QuestionForm(){
  const router=useRouter(); const {lang}=useLanguage(); const t=lang==="ne"; const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  async function submit(e){e.preventDefault();setBusy(true);const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user){setError(t?"पहिले लगइन गर्नुहोस्।":"Please log in first.");setBusy(false);return;}const fd=new FormData(e.currentTarget);const anon=fd.get("anonymous")==="on";const {data,error}=await supabase.from("questions").insert({author_id:anon?null:user.id,is_anonymous:anon,title:fd.get("title"),body:fd.get("body")}).select("id").single();if(error)setError(error.message);else router.push(`/ask/${data.id}`);setBusy(false);}
  return <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-[#E8DED5] bg-white p-5 md:p-8">{error&&<div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}<label className="grid gap-2 text-sm font-bold">{t?"प्रश्न":"Question"}<input required name="title" className="rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label><label className="grid gap-2 text-sm font-bold">{t?"विवरण":"Details"}<textarea required name="body" rows={4} className="rounded-xl border border-[#DDD3C8] px-4 py-3 font-normal"/></label><label className="flex gap-2 text-sm"><input type="checkbox" name="anonymous"/> {t?"अज्ञात रूपमा सोध्नुहोस्":"Ask anonymously"}</label><button disabled={busy} className="rounded-full bg-[#DC143C] px-5 py-3 font-bold text-white">{busy?(t?"पेस हुँदै...":"Posting..."):(t?"प्रश्न सोध्नुहोस्":"Ask question")}</button></form>
}
