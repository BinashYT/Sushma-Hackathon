"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import Toast from "@/components/ui/Toast";

const COLORS = ["#003893", "#DC143C", "#D9A43B", "#6E4B73", "#287A43", "#68737F"];

export default function ModerationPage() {
  const { t, lang } = useT();
  const supabase = useMemo(() => createClient(), []);
  const [role, setRole] = useState(null);
  const [allowed, setAllowed] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [reports, setReports] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [flags, setFlags] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        setAllowed(false);
        setLoading(false);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", auth.user.id)
        .maybeSingle();
      const staff = ["volunteer", "admin"].includes(profile?.role);
      setRole(profile?.role || "user");
      setAllowed(staff);
      if (!staff) {
        setLoading(false);
        return;
      }
      await refreshData();
      setLoading(false);
    }
    load();
  }, [supabase]);

  async function refreshData() {
    const [reportResult, questionResult, answerResult, flagResult, profileResult] = await Promise.all([
      supabase.from("reports").select("*").order("created_at", { ascending: false }),
      supabase.from("questions").select("*").order("created_at", { ascending: false }),
      supabase.from("answers").select("*").order("created_at", { ascending: false }),
      supabase.from("flags").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id,username,display_name,avatar_url,role,created_at").order("created_at", { ascending: false }),
    ]);
    setReports(reportResult.data || []);
    setQuestions(questionResult.data || []);
    setAnswers(answerResult.data || []);
    setFlags(flagResult.data || []);
    setProfiles(profileResult.data || []);
    const firstError = [reportResult, questionResult, answerResult, flagResult, profileResult].find(item => item.error);
    if (firstError?.error) setError(firstError.error.message);
  }

  async function updateReport(id, status) {
    setError("");
    const patch = { status };
    if (status === "verified") {
      patch.verified_at = new Date().toISOString();
      const { data } = await supabase.auth.getUser();
      patch.verified_by = data.user?.id || null;
    }
    const { error: updateError } = await supabase.from("reports").update(patch).eq("id", id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setReports(items => items.map(item => item.id === id ? { ...item, ...patch } : item));
    setToast(t("admin.actionSaved"));
  }

  async function hideIdentifiers(id) {
    setError("");
    const { error: updateError } = await supabase.from("reports").update({ scammer_identifiers: {} }).eq("id", id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setReports(items => items.map(item => item.id === id ? { ...item, scammer_identifiers: {} } : item));
    setToast(t("admin.actionSaved"));
  }

  async function flagDuplicate(report) {
    setError("");
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const { error: insertError } = await supabase.from("flags").insert({
      target_type: "report",
      target_id: report.id,
      reason: "Possible duplicate report",
      created_by: data.user.id,
    });
    if (insertError) {
      setError(insertError.message);
      return;
    }
    await refreshData();
    setToast(t("admin.actionSaved"));
  }

  async function changeRole(profileId, nextRole) {
    setError("");
    const { error: roleError } = await supabase.rpc("set_user_role", {
      target_user_id: profileId,
      new_role: nextRole,
    });
    if (roleError) {
      setError(roleError.message);
      return;
    }
    setProfiles(items => items.map(item => item.id === profileId ? { ...item, role: nextRole } : item));
    setToast(t("admin.actionSaved"));
  }

  const statusCount = useMemo(() => {
    const statusLabels = {
      open: t("admin.open"),
      verified: t("admin.verified"),
      hidden: t("admin.hidden"),
      removed: t("admin.removed"),
    };
    return Object.keys(statusLabels).map(key => ({
      name: statusLabels[key],
      value: reports.filter(report => report.status === key).length,
    })).filter(item => item.value > 0);
  }, [reports, t]);

  const scamTypeCount = useMemo(() => {
    const counts = reports.reduce((acc, report) => {
      const key = report.scam_type || "other";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [reports]);

  const trendData = useMemo(() => {
    const locale = lang === "ne" ? "ne-NP" : "en-US";
    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (13 - index));
      const key = date.toISOString().slice(0, 10);
      return {
        date: date.toLocaleDateString(locale, { month: "short", day: "numeric" }),
        reports: reports.filter(report => String(report.created_at || "").slice(0, 10) === key).length,
      };
    });
  }, [reports, lang]);

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();
    return reports.filter(report => {
      const matchesStatus = !statusFilter || report.status === statusFilter;
      const matchesQuery = !query || `${report.title || ""} ${report.description || ""} ${report.scam_type || ""}`.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [reports, search, statusFilter]);

  const filteredProfiles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return profiles.filter(profile => `${profile.display_name || ""} ${profile.username || ""} ${profile.role || ""}`.toLowerCase().includes(query));
  }, [profiles, search]);

  if (allowed === null || loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-[#EEE7DF]" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map(item => <div key={item} className="h-32 animate-pulse rounded-[20px] bg-[#EEE7DF]" />)}</div>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <EmptyState title={t("admin.accessRequired")} actionLabel={t("common.back")} actionHref="/" icon="!" />
        <p className="mt-4 text-center text-sm leading-6 text-[#68737F]">{t("admin.accessDescription")}</p>
      </div>
    );
  }

  const openCount = reports.filter(report => report.status === "open").length;
  const verifiedCount = reports.filter(report => report.status === "verified").length;
  const metricCards = [
    [reports.length, t("admin.totalReports"), "#003893", "warning"],
    [openCount, t("admin.openReports"), "#DC143C", "open"],
    [verifiedCount, t("admin.verifiedReports"), "#287A43", "verified"],
    [flags.length, t("admin.communityFlags"), "#D9A43B", "flag"],
  ];

  const tabs = [
    ["overview", t("admin.overview")],
    ["reports", t("admin.reports")],
    ["flags", t("admin.flags")],
    ["users", t("admin.users")],
    ["questions", t("admin.questions")],
  ];

  return (
    <div className="min-h-[75vh] bg-[#F7F8FC]">
      <div className="mx-auto max-w-[1400px] px-4 py-8 md:px-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#DC143C]">{role === "admin" ? t("admin.title") : t("admin.volunteerModeration")}</p>
            <h1 className="mt-1 text-3xl font-bold text-[#17253A]">{t("admin.overview")}</h1>
          </div>
          <div className="text-right text-xs text-[#68737F]">
            <span className="block font-bold">{t("admin.lastUpdated")}</span>
            <time>{new Date().toLocaleString(lang === "ne" ? "ne-NP" : "en-US")}</time>
          </div>
        </header>

        {error && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <nav className="mt-7 flex gap-2 overflow-x-auto border-b border-[#E0E6F0] pb-px" aria-label={t("admin.title")}>
          {tabs.map(([key, label]) => (
            <button key={key} type="button" data-icon={key === "overview" ? "◫" : key === "reports" ? "⚑" : key === "flags" ? "!" : key === "users" ? "♟" : "?"} onClick={() => { setActiveTab(key); setSearch(""); }} className={`min-h-12 shrink-0 border-b-2 px-4 text-sm font-bold ${activeTab === key ? "border-[#DC143C] text-[#DC143C]" : "border-transparent text-[#68737F]"}`}>
              {label}
            </button>
          ))}
        </nav>

        {activeTab === "overview" && (
          <div className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {metricCards.map(([value, label, color, kind]) => (
                <div key={label} className="rounded-[20px] border border-[#E0E6F0] bg-white p-5 shadow-[0_8px_24px_rgba(27,63,117,.06)]">
                  <div className="flex items-start justify-between">
                    <div><b className="block text-3xl" style={{ color }}>{value}</b><span className="mt-1 block text-sm text-[#68737F]">{label}</span></div>
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-[#F2F5FB] text-[#003893]" aria-hidden="true">{kind === "verified" ? "✓" : kind === "flag" ? "!" : kind === "warning" ? "⌁" : "●"}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.8fr)]">
              <section className="rounded-[20px] border border-[#E0E6F0] bg-white p-5 shadow-[0_8px_24px_rgba(27,63,117,.05)]">
                <div className="mb-5 flex items-center justify-between"><h2 className="font-bold text-[#17253A]">{t("admin.reportTrend")}</h2><span className="text-xs text-[#68737F]">{t("admin.trendRange")}</span></div>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <defs><linearGradient id="reportFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#DC143C" stopOpacity={0.28}/><stop offset="95%" stopColor="#DC143C" stopOpacity={0.02}/></linearGradient></defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F6" />
                      <XAxis dataKey="date" tick={{ fill: "#68737F", fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis allowDecimals={false} tick={{ fill: "#68737F", fontSize: 11 }} tickLine={false} axisLine={false} />
                      <Tooltip />
                      <Area type="monotone" dataKey="reports" stroke="#DC143C" fill="url(#reportFill)" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="rounded-[20px] border border-[#E0E6F0] bg-white p-5 shadow-[0_8px_24px_rgba(27,63,117,.05)]">
                <h2 className="font-bold text-[#17253A]">{t("admin.statusDistribution")}</h2>
                <div className="mt-3 h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusCount} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3}>
                        {statusCount.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {statusCount.map((item, index) => <div key={item.name} className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: COLORS[index % COLORS.length] }} /><span className="text-[#68737F]">{item.name}: <b className="text-[#17253A]">{item.value}</b></span></div>)}
                </div>
              </section>
            </div>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(280px,.75fr)]">
              <section className="rounded-[20px] border border-[#E0E6F0] bg-white p-5">
                <h2 className="mb-5 font-bold text-[#17253A]">{t("admin.topScamTypes")}</h2>
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scamTypeCount} layout="vertical" margin={{ top: 0, right: 12, left: 8, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F6" horizontal={false} />
                      <XAxis type="number" allowDecimals={false} tick={{ fill: "#68737F", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="name" width={110} tick={{ fill: "#68737F", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#003893" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
              <section className="rounded-[20px] border border-[#E0E6F0] bg-white p-5">
                <h2 className="font-bold text-[#17253A]">{t("admin.recentReports")}</h2>
                <div className="mt-4 space-y-3">
                  {reports.slice(0, 5).map(report => (
                    <Link key={report.id} href={`/report/${report.id}`} className="block rounded-xl border border-[#EDF0F6] p-3 transition hover:border-[#C8D2E6]">
                      <div className="flex items-start justify-between gap-3"><b className="line-clamp-1 text-sm">{report.title}</b><span className={`h-2 w-2 shrink-0 rounded-full ${report.status === "verified" ? "bg-[#287A43]" : report.status === "removed" ? "bg-[#A81832]" : "bg-[#D9A43B]"}`} /></div>
                      <p className="mt-1 text-xs text-[#68737F]">{report.scam_type} · {report.status}</p>
                    </Link>
                  ))}
                  {!reports.length && <p className="py-8 text-center text-sm text-[#68737F]">{t("admin.noReports")}</p>}
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === "reports" && (
          <section className="mt-6">
            <div className="mb-4 grid gap-3 rounded-[20px] border border-[#E0E6F0] bg-white p-4 sm:grid-cols-[1fr_180px]">
              <input value={search} onChange={event => setSearch(event.target.value)} placeholder={t("admin.searchReports")} className="min-h-12 rounded-xl border border-[#DDE3EE] px-4 outline-none focus:border-[#003893]" />
              <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} className="min-h-12 rounded-xl border border-[#DDE3EE] px-3 outline-none">
                <option value="">{t("admin.allStatus")}</option>
                <option value="open">{t("admin.open")}</option>
                <option value="verified">{t("admin.verified")}</option>
                <option value="hidden">{t("admin.hidden")}</option>
                <option value="removed">{t("admin.removed")}</option>
              </select>
            </div>
            <div className="overflow-hidden rounded-[20px] border border-[#E0E6F0] bg-white">
              {filteredReports.length ? (
                <div className="divide-y divide-[#EDF0F6]">
                  {filteredReports.map(report => (
                    <article key={report.id} className="p-4 md:p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="type">{report.scam_type}</Badge>
                            {report.status === "verified" && <Badge tone="verified">✓ {t("badge.verified")}</Badge>}
                            {report.is_anonymous && <Badge tone="anonymous">{t("badge.anonymous")}</Badge>}
                          </div>
                          <h2 className="mt-3 text-base font-bold"><Link href={`/report/${report.id}`} className="hover:text-[#DC143C]">{report.title}</Link></h2>
                          <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#68737F]">{report.description}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {report.status !== "verified" && <button type="button" data-icon="✓" onClick={() => updateReport(report.id, "verified")} className="button-mint min-h-11 px-4 text-sm font-bold">{t("admin.verify")}</button>}
                          {report.status === "hidden" ? <button type="button" data-icon="↺" onClick={() => updateReport(report.id, "open")} className="button-ocean min-h-11 px-4 text-sm font-bold">{t("admin.restore")}</button> : <button type="button" data-icon="◉" onClick={() => updateReport(report.id, "hidden")} className="button-gold min-h-11 px-4 text-sm font-bold">{t("admin.hide")}</button>}
                          <button type="button" data-icon="◎" onClick={() => hideIdentifiers(report.id)} className="button-ocean min-h-11 px-4 text-sm font-bold">{t("admin.hideIdentifiers")}</button>
                          {role === "admin" && <button type="button" data-icon="−" onClick={() => updateReport(report.id, "removed")} className="min-h-11 px-4 text-sm font-bold text-[#A81832] bg-[#FDE8EC]">{t("admin.remove")}</button>}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : <EmptyState title={t("admin.noReports")} icon="!" />}
            </div>
          </section>
        )}

        {activeTab === "flags" && (
          <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_280px]">
            <div className="overflow-hidden rounded-[20px] border border-[#E0E6F0] bg-white">
              {flags.length ? <div className="divide-y divide-[#EDF0F6]">{flags.map(flag => (
                <article key={flag.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div><Badge tone="status">{flag.target_type}</Badge><p className="mt-3 font-bold">{flag.reason}</p><span className="mt-1 block text-xs text-[#68737F]">{flag.target_id}</span></div>
                  {flag.target_type === "report" && <Link href={`/report/${flag.target_id}`} className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#DDE3EE] px-4 text-sm font-bold text-[#003893]">{t("admin.view")}</Link>}
                </article>
              ))}</div> : <EmptyState title={t("admin.noFlags")} icon="✓" />}
            </div>
            <aside className="h-fit rounded-[20px] border border-[#E0E6F0] bg-white p-5">
              <h2 className="font-bold">{t("admin.flagQueue")}</h2>
              <b className="mt-4 block text-4xl text-[#DC143C]">{flags.length}</b>
            </aside>
          </section>
        )}

        {activeTab === "users" && role === "admin" && (
          <section className="mt-6">
            <div className="mb-4 rounded-[20px] border border-[#E0E6F0] bg-white p-4">
              <input value={search} onChange={event => setSearch(event.target.value)} placeholder={t("admin.searchUsers")} className="min-h-12 w-full rounded-xl border border-[#DDE3EE] px-4 outline-none focus:border-[#003893]" />
            </div>
            <div className="overflow-hidden rounded-[20px] border border-[#E0E6F0] bg-white">
              {filteredProfiles.length ? <div className="divide-y divide-[#EDF0F6]">{filteredProfiles.map(profile => (
                <article key={profile.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[#EEF3FF] font-bold text-[#003893]">{profile.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> : (profile.display_name || "U").slice(0, 1).toUpperCase()}</div>
                    <div><b className="block">{profile.display_name || t("report.member")}</b><span className="text-xs text-[#68737F]">@{profile.username || t("common.user")} · {profile.role}</span></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="sr-only" htmlFor={`role-${profile.id}`}>{t("admin.role")}</label>
                    <select id={`role-${profile.id}`} defaultValue={profile.role} onChange={event => changeRole(profile.id, event.target.value)} className="min-h-11 rounded-xl border border-[#DDE3EE] bg-white px-3 text-sm font-bold">
                      <option value="user">{t("admin.roleUser")}</option>
                      <option value="volunteer">{t("admin.roleVolunteer")}</option>
                      <option value="admin">{t("admin.roleAdmin")}</option>
                    </select>
                  </div>
                </article>
              ))}</div> : <EmptyState title={t("admin.noUsers")} icon="@" />}
            </div>
          </section>
        )}

        {activeTab === "users" && role !== "admin" && (
          <div className="mt-6"><EmptyState title={t("admin.accessRequired")} actionLabel={t("common.back")} actionHref="/" icon="!" /></div>
        )}

        {activeTab === "questions" && (
          <section className="mt-6 grid gap-4 md:grid-cols-2">
            {questions.length ? questions.map(question => (
              <article key={question.id} className="rounded-[20px] border border-[#E0E6F0] bg-white p-5">
                {question.is_anonymous && <Badge tone="anonymous">{t("badge.anonymous")}</Badge>}
                <h2 className="mt-3 font-bold">{question.title}</h2>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#68737F]">{question.body}</p>
                <div className="mt-4 flex items-center justify-between border-t border-[#EDF0F6] pt-3">
                  <span className="text-xs text-[#68737F]">{answers.filter(answer => answer.question_id === question.id).length} {t("admin.answersCount")}</span>
                  <Link href={`/ask/${question.id}`} className="min-h-11 content-center text-sm font-bold text-[#003893]">{t("admin.view")} →</Link>
                </div>
              </article>
            )) : <div className="md:col-span-2"><EmptyState title={t("admin.noQuestions")} icon="?" /></div>}
          </section>
        )}
      </div>
      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}
