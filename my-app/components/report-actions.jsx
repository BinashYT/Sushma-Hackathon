"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useLanguage } from "./language-provider";

export default function ReportActions({report,comments:initialComments=[]}) {
  const supabase=useMemo(()=>createClient(),[]); const {lang}=useLanguage(); const t=lang==="ne";
  const [user,setUser]=useState(null); const [comments,setComments]=useState(initialComments); const [busy,setBusy]=useState(false); const [members,setMembers]=useState([]); const [error,setError]=useState("");
  useEffect(()=>{supabase.auth.getUser().then(({data})=>setUser(data.user));},[supabase]);
  async function requireLogin(){if(!user){setError(t?"पहिले लगइन गर्नुहोस्।":"Please log in first.");return false;}return true;}
  async function addComment(e){e.preventEvent?.();e.preventDefault();if(!await requireLogin())return;const body=new FormData(e.currentTarget).get("body");const anon=new FormData(e.currentTarget).get("anonymous")==="on";setBusy(true);const {data,error}=await supabase.from("comments").insert({report_id:report.id,author_id:anon?null:user.id,is_anonymous:anon,body}).select("*").single();setBusy(false);if(error)setError(error.message);else setComments(c=>[data,...c]);e.currentTarget.reset();}
  async function meToo(e){e.preventDefault();if(!await requireLogin())return;setBusy(true);const details=new FormData(e.currentTarget).get("details");const {error}=await supabase.rpc("add_me_too",{p_report_id:report.id,p_details:details});setBusy(false);if(error)setError(error.message);else{setComments(c=>[{body:details||"I experienced the same scam",created_at:new Date().toISOString()},...c]);window.location.reload();}}
  async function join(){if(!await requireLogin())return;setBusy(true);const {error}=await supabase.from("group_members").insert({report_id:report.id,user_id:user.id});if(error)setError(error.message==="duplicate key value violates unique constraint \"group_members_report_id_user_id_key\""?"तपाईं पहिले नै सामेल हुनुहुन्छ।":"");setBusy(false);await loadMembers();}
  async function loadMembers(){const {data}=await supabase.from("group_members").select("user_id,profiles(display_name)").eq("report_id",report.id);setMembers(data||[]);}
  useEffect(()=>{if(user)loadMembers();},[user]);
  async function flag(){if(!await requireLogin())return;const reason=prompt(t?"गलत रिपोर्टको कारण:":"Reason this should be removed?");if(!reason)return;await supabase.from("flags").insert({target_type:"report",target_id:report.id,reason,created_by:user.id});setError(t?"झण्डा पेश भयो।":"Report flagged for review.");}
  return (
    <div className="space-y-5">
      {error&&<div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="flex flex-wrap gap-3">
        <button onClick={join} disabled={busy} className="rounded-full bg-[#003893] px-5 py-3 font-bold text-white">{t?"यस समूहमा सामेल हुनुहोस्":"Join this group"}</button>
        <form onSubmit={meToo} className="flex flex-wrap gap-2"><input name="details" placeholder={t?"मलाई पनि भयो":"It happened to me too"} className="rounded-full border border-[#DDD3C8] px-4"/><button className="rounded-full bg-[#FDE8EC] px-5 py-3 font-bold text-[#DC143C]">{t?"मलाई पनि भयो":"Me too"}</button></form>
        <button onClick={flag} className="rounded-full border px-5 py-3 text-sm">{t?"गलत रिपोर्ट रिपोर्ट गर्नुहोस्":"Flag"}</button>
      </div>
      {members.length>0&&<div className="rounded-xl border border-[#E8DED5] bg-white p-4"><b>{t?"सामेल व्यक्तिहरू":"Affected people"}</b><div className="mt-3 flex flex-wrap gap-2">{members.map((m,i)=><span key={i} className="rounded-full bg-[#EEF3FF] px-3 py-1 text-sm">{m.profiles?.display_name||"Community member"}</span>)}</div></div>}
      <div className="rounded-xl border border-[#E8DED5] bg-white p-4"><b>{t?"टिप्पणीहरू":"Comments"}</b>
        <form onSubmit={addComment} className="mt-3 flex gap-2"><input name="body" required placeholder={t?"टिप्पणी लेख्नुहोस्":"Write a comment"} className="min-w-0 flex-1 rounded-xl border border-[#DDD3C8] px-4"/><input type="hidden" name="anonymous" value=""/><button className="rounded-full bg-[#DC143C] px-4 py-2 text-sm font-bold text-white">{t?"पेस गर्नुहोस्":"Post"}</button></form>
        <div className="mt-4 space-y-3">{comments.map((c,i)=><div key={c.id||i} className="rounded-lg bg-[#FFF9F3] p-3 text-sm"><b>{c.is_anonymous?"Anonymous":c.author_id?"Community member":"Community member"}</b><p className="mt-1">{c.body}</p></div>)}</div>
      </div>
    </div>
  );
}
