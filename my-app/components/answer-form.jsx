"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function AnswerForm({questionId,onAdded}){const {t}=useT();const [busy,setBusy]=useState(false);const [error,setError]=useState("");async function submit(e){e.preventDefault();const form=e.currentTarget;const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user){setError(t("answers.loginRequired"));return;}const fd=new FormData(form);const anon=fd.get("anonymous")==="on";setBusy(true);const {data,error}=await supabase.from("answers").insert({question_id:questionId,author_id:anon?null:user.id,is_anonymous:anon,body:fd.get("body")}).select("*").single();setBusy(false);if(error)setError(error.message);else{onAdded?.(data);form.reset();}}return <form onSubmit={submit} className="mt-4 grid gap-3">{error&&<p className="text-sm text-red-700">{error}</p>}<textarea required name="body" rows={3} placeholder={t("answers.placeholder")} className="rounded-xl border border-[#DDD3C8] px-4 py-3"/><label className="min-h-11 text-sm"><input type="checkbox" name="anonymous"/> {t("answers.anonymousLabel")}</label><button disabled={busy} className="min-h-12 rounded-full bg-[#003893] px-5 text-sm font-bold text-white disabled:opacity-60">{busy?t("common.loading"):t("answers.post")}</button></form>}
