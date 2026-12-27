"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { CardSkeleton } from "@/components/ui/Skeleton";
import ShareProfileReport from "@/components/share-profile-report";

export default function PublicProfilePage({ params }) {
  const { t } = useT();
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState(null);
  const [reports, setReports] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("posts");
  const [ownProfile, setOwnProfile] = useState(false);

  useEffect(() => {
    params.then(({ username: value }) => setUsername(value));
  }, [params]);

  useEffect(() => {
    if (!username) return;
    const supabase = createClient();
    async function load() {
      const { data: found } = await supabase
        .from("profiles")
        .select("id,username,display_name,avatar_url,bio,created_at")
        .ilike("username", username)
        .maybeSingle();
      setProfile(found);

      if (found) {
        const [reportResult, questionResult, authResult] = await Promise.all([
          supabase.from("reports").select("id,title,description,scam_type,status,is_anonymous,created_at").eq("author_id", found.id).order("created_at", { ascending: false }),
          supabase.from("questions").select("id,title,body,is_anonymous,created_at").eq("author_id", found.id).order("created_at", { ascending: false }),
          supabase.auth.getUser(),
        ]);
        setReports(reportResult.data || []);
        setQuestions(questionResult.data || []);
        setOwnProfile(authResult.data.user?.id === found.id);
      }
      setLoading(false);
    }
    load();
  }, [username]);

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-10"><div className="h-48 animate-pulse rounded-[24px] bg-[#EEE7DF]" /><div className="mt-6"><CardSkeleton count={3} /></div></div>;
  }
  if (!profile) {
    return <div className="mx-auto max-w-md px-4 py-16"><EmptyState title={t("notFound.title")} actionLabel={t("common.back")} actionHref="/" /></div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:py-14">
      <section className="relative overflow-hidden rounded-[24px] border border-[#E8DED5] bg-white p-6 shadow-[0_14px_36px_rgba(72,58,45,.07)] md:p-8">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-[#EEF3FF] to-[#FFF1F3]" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end">
          <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-[#F3EDF4] shadow-md">
            {profile.avatar_url ? <img src={profile.avatar_url} alt={`${profile.display_name} ${t("profile.avatar")}`} className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-3xl font-bold text-[#6E4B73]" aria-hidden="true">{profile.display_name?.slice(0, 1).toUpperCase()}</span>}
          </div>
          <div className="min-w-0 flex-1 pb-1">
            <h1 className="text-3xl font-bold text-[#003893]">{profile.display_name}</h1>
            <p className="mt-1 font-bold text-[#68737F]">@{profile.username}</p>
            {profile.bio && <p className="mt-3 max-w-2xl text-sm leading-7 text-[#5F646B]">{profile.bio}</p>}
          </div>
          {ownProfile && <Link href="/profile/setup" className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#BFC9DD] bg-white px-5 text-sm font-bold text-[#003893]">{t("profile.setup")}</Link>}
          <ShareProfileReport
            title={profile.display_name}
            text={`@${profile.username} — ${profile.bio || t("profile.communityMember")}`}
            label="profile"
            compact
          />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#E8DED5] bg-[#E8DED5] sm:max-w-md">
          <div className="bg-white px-4 py-4 text-center"><b className="block text-xl text-[#003893]">{reports.length}</b><span className="text-xs text-[#68737F]">{t("profile.posts")}</span></div>
          <div className="bg-white px-4 py-4 text-center"><b className="block text-xl text-[#003893]">{questions.length}</b><span className="text-xs text-[#68737F]">{t("profile.questions")}</span></div>
        </div>
      </section>

      <div className="mt-8 border-b border-[#E8DED5]" role="tablist">
        <button type="button" data-icon="⚑" role="tab" aria-selected={activeTab === "posts"} onClick={() => setActiveTab("posts")} className={`min-h-12 px-5 text-sm font-bold ${activeTab === "posts" ? "border-b-2 border-[#DC143C] text-[#DC143C]" : "text-[#68737F]"}`}>{t("profile.posts")} ({reports.length})</button>
        <button type="button" data-icon="?" role="tab" aria-selected={activeTab === "questions"} onClick={() => setActiveTab("questions")} className={`min-h-12 px-5 text-sm font-bold ${activeTab === "questions" ? "border-b-2 border-[#DC143C] text-[#DC143C]" : "text-[#68737F]"}`}>{t("profile.questions")} ({questions.length})</button>
      </div>

      <div className="mt-6">
        {activeTab === "posts" ? (
          reports.length ? <div className="grid gap-4 md:grid-cols-2">{reports.map(report => <Card key={report.id}><Link href={`/report/${report.id}`} className="block"><p className="text-xs font-bold text-[#DC143C]">{report.scam_type}</p><h2 className="mt-2 text-lg font-bold">{report.title}</h2><p className="mt-2 line-clamp-3 text-sm leading-6 text-[#68737F]">{report.description}</p></Link></Card>)}</div> : <EmptyState title={t("profile.noPosts")} actionLabel={t("hero.report")} actionHref="/report/new" />
        ) : (
          questions.length ? <div className="grid gap-4 md:grid-cols-2">{questions.map(question => <Card key={question.id}><Link href={`/ask/${question.id}`} className="block"><h2 className="text-lg font-bold">{question.title}</h2><p className="mt-2 line-clamp-3 text-sm leading-6 text-[#68737F]">{question.body}</p></Link></Card>)}</div> : <EmptyState title={t("profile.noQuestions")} actionLabel={t("hero.check")} actionHref="/ask" />
        )}
      </div>
    </div>
  );
}
