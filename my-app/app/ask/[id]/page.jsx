"use client";

import { useEffect,useState } from "react";
import { createClient } from "@/utils/supabase/client";
import AnswerForm from "@/components/answer-form";
import {useT} from "@/lib/i18n/LanguageProvider";

export default function QuestionDetail({params}) {
 const {t}=useT();
  const [id,setId]=useState(null); const [question,setQuestion]=useState(null); const [answers,setAnswers]=useState([]); const [staff,setStaff]=useState(false); const [error,setError]=useState("");
  useEffect(()=>{params.then(p=>setId(p.id));},[params]);
  useEffect(()=>{if(!id)return;const supabase=createClient();Promise.all([supabase.from("questions").select("*").eq("id",id).single(),supabase.from("answers").select("*").eq("question_id",id).order("created_at",{ascending:true}),supabase.auth.getUser()]).then(async([q,a,u])=>{setQuestion(q.data);setAnswers(a.data||[]);if(u.data.user){const {data:p}=await supabase.from("profiles").select("role").eq("id",u.data.user.id).single();setStaff(p&&["volunteer","admin"].includes(p.role));}})},[id]);
  async function verify(answerId){const supabase=createClient();const {error}=await supabase.from("answers").update({is_verified_answer:true}).eq("id",answerId);if(error)setError(error.message);else setAnswers(v=>v.map(a=>a.id===answerId?{...a,is_verified_answer:true}:a));}
  if(!question)return <div className="mx-auto max-w-3xl p-10">{t("common.loading")}</div>;
  return <div className="mx-auto max-w-3xl px-4 py-10"><div className="rounded-[14px] border border-[#E8DED5] bg-white p-6"><span className="text-sm font-bold text-[#DC143C]">{question.is_anonymous?t("ask.anonymous"):t("ask.community")}</span><h1 className="mt-2 text-3xl font-bold">{question.title}</h1><p className="mt-3 leading-7 text-[#5F646B]">{question.body}</p></div>{error&&<p className="mt-3 text-red-700">{error}</p>}<h2 className="mt-8 text-xl font-bold">{t("answers.title")}</h2><div className="mt-3 space-y-3">{answers.map(a=><div key={a.id} className="rounded-[10px] border border-[#E8DED5] bg-white p-4"><div className="mb-2 flex justify-between"><b>{a.is_anonymous?t("answers.anonymous"):t("answers.member")}</b>{a.is_verified_answer&&<span className="rounded-[8px] bg-[#E9F7EE] px-3 py-1 text-xs font-bold text-[#287A43]">✓ {t("answers.verified")}</span>}</div><p>{a.body}</p>{staff&&!a.is_verified_answer&&<button data-icon="✓" onClick={()=>verify(a.id)} className="button-mint mt-3 min-h-11 px-4 text-sm font-bold">{t("answers.markVerified")}</button>}</div>)}</div><AnswerForm questionId={id} onAdded={a=>setAnswers(v=>[...v,a])}/></div>;
}
