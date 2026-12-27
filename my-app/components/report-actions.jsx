"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function ReportActions({report,comments:initialComments=[]}) {
  const supabase=useMemo(()=>createClient(),[]); const {t}=useT();
  const [user,setUser]=useState(null); const [isStaff,setIsStaff]=useState(false); const [comments,setComments]=useState(initialComments); const [busy,setBusy]=useState(false); const [deletingId,setDeletingId]=useState(null); const [members,setMembers]=useState([]); const [error,setError]=useState(""); const [notice,setNotice]=useState("");
  const [reacted,setReacted]=useState(false); const [reactionCount,setReactionCount]=useState(report.me_too_count||0);
  useEffect(()=>{
    supabase.auth.getUser().then(async ({data})=>{
      setUser(data.user);
      if(!data.user){setIsStaff(false);return;}
      const {data:profile}=await supabase
        .from("profiles")
        .select("role")
        .eq("id",data.user.id)
        .maybeSingle();
      setIsStaff(["volunteer","admin"].includes(profile?.role));
    });
  },[supabase]);
  useEffect(()=>{
    if(!user)return;
    supabase.from("report_reactions").select("report_id").eq("report_id",report.id).eq("user_id",user.id).maybeSingle().then(({data})=>setReacted(Boolean(data)));
  },[user,report.id,supabase]);
  async function requireLogin(){if(!user){setError(t("ask.loginRequired"));return false;}return true;}
  async function addComment(e){e.preventDefault();const form=e.currentTarget;if(!await requireLogin())return;const fd=new FormData(form);const body=fd.get("body");const anon=fd.get("anonymous")==="on";setBusy(true);const {data,error}=await supabase.from("comments").insert({report_id:report.id,author_id:anon?null:user.id,is_anonymous:anon,body}).select("*").single();setBusy(false);if(error)setError(error.message);else setComments(c=>[data,...c]);form.reset();}
  async function meToo(e){e.preventDefault();const form=e.currentTarget;if(!await requireLogin())return;setBusy(true);const details=new FormData(form).get("details");const {error}=await supabase.rpc("add_me_too",{p_report_id:report.id,p_details:details});setBusy(false);if(error)setError(error.message);else{setComments(c=>[{body:details||"I experienced the same scam",created_at:new Date().toISOString()},...c]);window.location.reload();}}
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
  async function deleteComment(commentId){
    if(!commentId || !isStaff) return;
    if(!window.confirm(t("report.deleteCommentConfirm"))) return;
    setDeletingId(commentId);
    setError("");
    setNotice("");
    const {error:deleteError}=await supabase
      .from("comments")
      .delete()
      .eq("id",commentId);
    setDeletingId(null);
    if(deleteError){
      setError(deleteError.message);
      return;
    }
    setComments(items=>items.filter(comment=>comment.id!==commentId));
    setNotice(t("report.commentDeleted"));
  }
  return (
    <div className="space-y-5">
      {error&&<div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {notice&&<div className="rounded-xl border border-[#B8DFC5] bg-[#EDF8F1] p-3 text-sm font-semibold text-[#287A43]">{notice}</div>}
      <div className="rounded-[20px] border border-[#E8DED5] bg-white p-4 shadow-[0_8px_24px_rgba(72,58,45,.05)]">
        <div className="flex flex-wrap items-center gap-3">
          <button data-icon="♥" onClick={toggleReaction} disabled={busy} aria-pressed={reacted} className={`flex items-center gap-2 px-5 py-3 font-bold transition ${reacted?"button-sunrise":"bg-[#FFF1F3] text-[#DC143C] hover:bg-[#FDE6EA]"}`}>
            <span className="text-lg" aria-hidden="true">{reacted?"♥":"♡"}</span>{t("report.meToo")} <b>{reactionCount}</b>
          </button>
          <button data-icon="＋" onClick={join} disabled={busy} className="button-ocean px-5 py-3 font-bold">{t("report.join")}</button>
          <button data-icon="⚑" onClick={flag} className="ml-auto border border-[#DDD3C8] px-4 py-3 text-sm font-bold text-[#68737F]">{t("report.flag")}</button>
        </div>
      </div>
      {members.length>0&&<div className="rounded-xl border border-[#E8DED5] bg-white p-4"><b>{t("report.affected")}</b><div className="mt-3 flex flex-wrap gap-2">{members.map((m,i)=><span key={i} className="rounded-full bg-[#EEF3FF] px-3 py-1 text-sm">{m.profiles?.display_name||t("report.member")}</span>)}</div></div>}
      <div id="comments" className="scroll-mt-28 rounded-[20px] border border-[#E8DED5] bg-white p-5 shadow-[0_8px_24px_rgba(72,58,45,.05)]"><div className="flex items-center justify-between"><b className="text-lg">{t("report.comments")}</b><span className="rounded-full bg-[#EEF3FF] px-3 py-1 text-xs font-bold text-[#003893]">{comments.length}</span></div>
        <form onSubmit={addComment} className="mt-4 flex items-center gap-2">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EEF3FF] text-sm font-bold text-[#003893]">{user?"Y":"A"}</span>
          <input name="body" required placeholder={t("report.commentPlaceholder")} className="min-w-0 flex-1 rounded-full border border-[#DDD3C8] bg-[#FFFDFB] px-4 py-3 outline-none focus:border-[#003893]"/>
          <label className="hidden items-center gap-2 text-xs text-[#68737F] sm:flex"><input type="checkbox" name="anonymous" />{t("badge.anonymous")}</label>
          <button data-icon="↗" disabled={busy} className="button-sunrise px-5 py-3 text-sm font-bold">{t("report.post")}</button>
        </form>
        <div className="mt-5 space-y-4">
          {comments.length ? comments.map((c,i)=>(
            <div key={c.id||i} className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F3EDF4] text-xs font-bold text-[#6E4B73]">{c.is_anonymous?"A":"M"}</span>
              <div className="flex-1 rounded-2xl rounded-tl-md bg-[#FFF9F3] px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <b className="text-sm">{c.is_anonymous?t("badge.anonymous"):t("report.member")}</b>
                  {isStaff && c.id && (
                    <button
                      type="button"
                      onClick={()=>deleteComment(c.id)}
                      disabled={deletingId===c.id}
                      className="before:hidden after:hidden inline-flex min-h-8 items-center rounded-full px-3 text-xs font-bold text-[#A81832] transition hover:bg-[#FDE8EC] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingId===c.id?t("common.loading"):t("report.deleteComment")}
                    </button>
                  )}
                </div>
                <p className="mt-1 text-sm leading-6 text-[#5F646B]">{c.body}</p>
              </div>
            </div>
          )) : <p className="py-6 text-center text-sm text-[#68737F]">{t("report.emptyComments")}</p>}
        </div>
      </div>
    </div>
  );
}
