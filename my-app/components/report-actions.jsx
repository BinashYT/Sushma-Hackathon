"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function ReportActions({report,comments:initialComments=[]}) {
  const supabase=useMemo(()=>createClient(),[]); const {t}=useT();
  const [user,setUser]=useState(null); const [comments,setComments]=useState(initialComments); const [busy,setBusy]=useState(false); const [members,setMembers]=useState([]); const [error,setError]=useState("");
  const [reacted,setReacted]=useState(false); const [reactionCount,setReactionCount]=useState(report.me_too_count||0);
  useEffect(()=>{supabase.auth.getUser().then(({data})=>setUser(data.user));},[supabase]);
  useEffect(()=>{
    if(!user)return;
    supabase.from("report_reactions").select("report_id").eq("report_id",report.id).eq("user_id",user.id).maybeSingle().then(({data})=>setReacted(Boolean(data)));
  },[user,report.id,supabase]);
  async function requireLogin(){if(!user){setError(t("ask.loginRequired"));return false;}return true;}
  async function addComment(e){e.preventEvent?.();e.preventDefault();if(!await requireLogin())return;const body=new FormData(e.currentTarget).get("body");const anon=new FormData(e.currentTarget).get("anonymous")==="on";setBusy(true);const {data,error}=await supabase.from("comments").insert({report_id:report.id,author_id:anon?null:user.id,is_anonymous:anon,body}).select("*").single();setBusy(false);if(error)setError(error.message);else setComments(c=>[data,...c]);e.currentTarget.reset();}
  async function meToo(e){e.preventDefault();if(!await requireLogin())return;setBusy(true);const details=new FormData(e.currentTarget).get("details");const {error}=await supabase.rpc("add_me_too",{p_report_id:report.id,p_details:details});setBusy(false);if(error)setError(error.message);else{setComments(c=>[{body:details||"I experienced the same scam",created_at:new Date().toISOString()},...c]);window.location.reload();}}
  async function toggleReaction(){
    if(!await requireLogin())return;
    setBusy(true);
    const {data,error}=await supabase.rpc("toggle_report_reaction",{p_report_id:report.id});
    setBusy(false);
    if(error){setError(error.message);return;}
    const result=Array.isArray(data)?data[0]:data;
    if(result){setReacted(result.reacted);setReactionCount(result.reaction_count);}
  }
  async function join(){if(!await requireLogin())return;setBusy(true);const {error}=await supabase.from("group_members").insert({report_id:report.id,user_id:user.id});if(error)setError(error.message);setBusy(false);await loadMembers();}
  async function loadMembers(){const {data}=await supabase.from("group_members").select("user_id,profiles(display_name)").eq("report_id",report.id);setMembers(data||[]);}
  useEffect(()=>{if(user)loadMembers();},[user]);
  async function flag(){if(!await requireLogin())return;const reason=prompt(t("report.flag"));if(!reason)return;await supabase.from("flags").insert({target_type:"report",target_id:report.id,reason,created_by:user.id});setError(t("report.flag"));}
  return (
    <div className="space-y-5">
      {error&&<div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="rounded-[20px] border border-[#E8DED5] bg-white p-4 shadow-[0_8px_24px_rgba(72,58,45,.05)]">
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={toggleReaction} disabled={busy} aria-pressed={reacted} className={`flex items-center gap-2 rounded-full px-5 py-3 font-bold transition ${reacted?"bg-[#DC143C] text-white shadow-[0_8px_18px_rgba(220,20,60,.16)]":"bg-[#FFF1F3] text-[#DC143C] hover:bg-[#FDE6EA]"}`}>
            <span className="text-lg" aria-hidden="true">{reacted?"♥":"♡"}</span>{t("report.meToo")} <b>{reactionCount}</b>
          </button>
          <button onClick={join} disabled={busy} className="rounded-full bg-[#003893] px-5 py-3 font-bold text-white">{t("report.join")}</button>
          <button onClick={flag} className="ml-auto rounded-full border border-[#DDD3C8] px-4 py-3 text-sm font-bold text-[#68737F]">{t("report.flag")}</button>
        </div>
      </div>
      {members.length>0&&<div className="rounded-xl border border-[#E8DED5] bg-white p-4"><b>{t("report.affected")}</b><div className="mt-3 flex flex-wrap gap-2">{members.map((m,i)=><span key={i} className="rounded-full bg-[#EEF3FF] px-3 py-1 text-sm">{m.profiles?.display_name||t("report.member")}</span>)}</div></div>}
      <div id="comments" className="scroll-mt-28 rounded-[20px] border border-[#E8DED5] bg-white p-5 shadow-[0_8px_24px_rgba(72,58,45,.05)]"><div className="flex items-center justify-between"><b className="text-lg">{t("report.comments")}</b><span className="rounded-full bg-[#EEF3FF] px-3 py-1 text-xs font-bold text-[#003893]">{comments.length}</span></div>
        <form onSubmit={addComment} className="mt-4 flex items-center gap-2">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EEF3FF] text-sm font-bold text-[#003893]">{user?"Y":"A"}</span>
          <input name="body" required placeholder={t("report.commentPlaceholder")} className="min-w-0 flex-1 rounded-full border border-[#DDD3C8] bg-[#FFFDFB] px-4 py-3 outline-none focus:border-[#003893]"/>
          <label className="hidden items-center gap-2 text-xs text-[#68737F] sm:flex"><input type="checkbox" name="anonymous" />{t("badge.anonymous")}</label>
          <button disabled={busy} className="rounded-full bg-[#DC143C] px-5 py-3 text-sm font-bold text-white">{t("report.post")}</button>
        </form>
        <div className="mt-5 space-y-4">{comments.length ? comments.map((c,i)=><div key={c.id||i} className="flex gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F3EDF4] text-xs font-bold text-[#6E4B73]">{c.is_anonymous?"A":"M"}</span><div className="flex-1 rounded-2xl rounded-tl-md bg-[#FFF9F3] px-4 py-3"><b className="text-sm">{c.is_anonymous?t("badge.anonymous"):t("report.member")}</b><p className="mt-1 text-sm leading-6 text-[#5F646B]">{c.body}</p></div></div>) : <p className="py-6 text-center text-sm text-[#68737F]">{t("report.emptyComments")}</p>}</div>
      </div>
    </div>
  );
}
