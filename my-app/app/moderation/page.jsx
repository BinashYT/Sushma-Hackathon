"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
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

const LocationDensityMap = dynamic(() => import("@/components/location-density-map"), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-2xl bg-[#EEF1F6]" />,
});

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
  const [reportLocations, setReportLocations] = useState([]);
  const [identityVerifications, setIdentityVerifications] = useState([]);
  const [identityBusy, setIdentityBusy] = useState("");
  const [identityReview, setIdentityReview] = useState(null);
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
    const [reportResult, questionResult, answerResult, flagResult, profileResult, locationResult, identityResult] = await Promise.all([
      supabase.from("reports").select("*").order("created_at", { ascending: false }),
      supabase.from("questions").select("*").order("created_at", { ascending: false }),
      supabase.from("answers").select("*").order("created_at", { ascending: false }),
      supabase.from("flags").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id,username,display_name,avatar_url,role,created_at").order("created_at", { ascending: false }),
      supabase.from("report_locations").select("*").order("created_at", { ascending: false }),
      supabase.from("identity_verifications").select("*").order("created_at", { ascending: false }),
    ]);
    setReports(reportResult.data || []);
    setQuestions(questionResult.data || []);
    setAnswers(answerResult.data || []);
    setFlags(flagResult.data || []);
    setProfiles(profileResult.data || []);
    setReportLocations(locationResult.data || []);
    setIdentityVerifications(identityResult.data || []);
    const firstError = [reportResult, questionResult, answerResult, flagResult, profileResult, locationResult, identityResult].find(item => item.error);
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

  async function openIdentityDocument(verification) {
    window.open(
      `/api/identity-document?user_id=${encodeURIComponent(verification.user_id)}&side=front`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function openIdentityBackDocument(verification) {
    if (!verification.document_back_path) return;
    window.open(
      `/api/identity-document?user_id=${encodeURIComponent(verification.user_id)}&side=back`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function reviewIdentity(verification, status) {
    if (role !== "admin" || !identityReview) return;
    setError("");
    const fullName = identityReview.fullName.trim();
    const dateOfBirth = identityReview.dateOfBirth || null;
    const documentNumber = identityReview.documentNumber.trim();
    const nationality = identityReview.nationality.trim();
    const rejectionReason = identityReview.rejectionReason.trim();

    if (status === "verified" && !fullName) {
      setError(t("identity.fullNameRequired"));
      return;
    }
    if (status === "verified" && (!dateOfBirth || !documentNumber || !nationality)) {
      setError(t("identity.allFieldsRequired"));
      return;
    }
    if (status === "verified" && !/^(20\d{2})-(0[1-9]|1[0-2])-((0[1-9])|([12]\d)|(3[12]))$/.test(dateOfBirth)) {
      setError(t("identity.bsDateFormat"));
      return;
    }
    if (status === "verified" && Number(dateOfBirth.slice(0, 4)) > 2080) {
      setError(t("identity.guardianRequired"));
      return;
    }
    if (status === "rejected" && !rejectionReason) {
      setError(t("identity.rejectionReasonRequired"));
      return;
    }

    setIdentityBusy(verification.user_id);
    const { error: reviewError } = await supabase.rpc("review_identity_verification", {
      p_user_id: verification.user_id,
      p_status: status,
      p_full_name: fullName,
      p_date_of_birth: dateOfBirth,
      p_document_number: documentNumber,
      p_nationality: nationality,
      p_rejection_reason: rejectionReason,
    });
    setIdentityBusy("");
    if (reviewError) {
      setError(reviewError.message);
      return;
    }
    setIdentityVerifications(items => items.map(item =>
      item.user_id === verification.user_id
        ? {
            ...item,
            status,
            verified_full_name: fullName || item.verified_full_name,
            verified_date_of_birth: dateOfBirth,
            verified_document_number: documentNumber || item.verified_document_number,
            verified_nationality: nationality || item.verified_nationality,
            rejection_reason: rejectionReason || null,
            reviewed_at: new Date().toISOString(),
          }
        : item
    ));
    setIdentityReview(null);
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

  const locationDensityData = useMemo(() => {
    const reportTypes = new Map(reports.map(report => [report.id, report.scam_type || "other"]));
    return reportLocations
      .filter(location => Number.isFinite(location.latitude) && Number.isFinite(location.longitude))
      .map(location => ({
        ...location,
        scam_type: reportTypes.get(location.report_id) || "other",
      }));
  }, [reports, reportLocations]);

  const locationTypeCount = useMemo(() => {
    const counts = locationDensityData.reduce((acc, location) => {
      acc[location.scam_type] = (acc[location.scam_type] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [locationDensityData]);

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
    ["locations", t("admin.locations")],
    ["identity", t("admin.identity")],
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

        {activeTab === "locations" && (
          <section className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.7fr)]">
            <div className="overflow-hidden rounded-[20px] border border-[#E0E6F0] bg-white p-3">
              {locationDensityData.length ? (
                <LocationDensityMap locations={locationDensityData} />
              ) : (
                <div className="grid h-[420px] place-items-center rounded-2xl bg-[#F7F9FD] px-6 text-center text-sm text-[#68737F]">
                  {t("admin.noLocations")}
                </div>
              )}
            </div>
            <aside className="rounded-[20px] border border-[#E0E6F0] bg-white p-5">
              <h2 className="font-bold text-[#17253A]">{t("admin.locationDensity")}</h2>
              <b className="mt-4 block text-4xl text-[#DC143C]">{locationDensityData.length}</b>
              <p className="mt-1 text-sm text-[#68737F]">{t("admin.locationReports")}</p>
              <div className="mt-6 h-[280px]">
                {locationTypeCount.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={locationTypeCount} layout="vertical" margin={{ top: 0, right: 8, left: 8, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EDF0F6" horizontal={false} />
                      <XAxis type="number" allowDecimals={false} tick={{ fill: "#68737F", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="name" width={105} tick={{ fill: "#68737F", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#DC143C" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="grid h-full place-items-center text-sm text-[#68737F]">{t("admin.noLocations")}</div>
                )}
              </div>
            </aside>
          </section>
        )}

        {activeTab === "identity" && role === "admin" && (
          <section className="mt-6">
            <div className="mb-4 rounded-[20px] border border-[#E0E6F0] bg-white p-4">
              <h2 className="font-bold text-[#17253A]">{t("identity.queue")}</h2>
              <p className="mt-1 text-sm text-[#68737F]">{t("identity.queueDesc")}</p>
            </div>
            <div className="overflow-hidden rounded-[20px] border border-[#E0E6F0] bg-white">
              {identityVerifications.length ? (
                <div className="divide-y divide-[#EDF0F6]">
                  {identityVerifications.map((verification) => {
                    const profile = profiles.find(item => item.id === verification.user_id);
                    return (
                      <article key={verification.user_id} className="p-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge tone={verification.status === "verified" ? "verified" : "status"}>
                                {verification.status === "verified"
                                  ? t("identity.verified")
                                  : verification.status === "rejected"
                                    ? t("identity.rejected")
                                    : t("identity.pending")}
                              </Badge>
                              <Badge tone="type">{verification.document_type.replaceAll("_", " ")}</Badge>
                            </div>
                            <h3 className="mt-3 font-bold text-[#17253A]">
                              {profile?.display_name || t("common.user")}
                              {profile?.username ? ` @${profile.username}` : ""}
                            </h3>
                            <p className="mt-1 text-xs text-[#68737F]">
                              {verification.original_filename || t("identity.document")} · {new Date(verification.created_at).toLocaleString()}
                            </p>
                            {verification.status === "verified" && (
                              <div className="mt-3 grid gap-1 text-sm text-[#68737F] sm:grid-cols-2">
                                {verification.verified_full_name && <span><b>{t("identity.adminFullName")}:</b> {verification.verified_full_name}</span>}
                                {verification.verified_date_of_birth && <span><b>{t("identity.adminDob")}:</b> {verification.verified_date_of_birth}</span>}
                                {verification.verified_document_number && <span><b>{t("identity.adminDocumentNumber")}:</b> {verification.verified_document_number}</span>}
                                {verification.verified_nationality && <span><b>{t("identity.adminNationality")}:</b> {verification.verified_nationality}</span>}
                              </div>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button type="button" onClick={() => openIdentityDocument(verification)} className="button-ocean min-h-11 px-4 text-sm font-bold">
                              {t("identity.viewDocument")}
                            </button>
                            {verification.document_back_path && (
                              <button type="button" onClick={() => openIdentityBackDocument(verification)} className="min-h-11 rounded-full border border-[#C9D5E8] px-4 text-sm font-bold text-[#003893]">
                                {t("identity.viewDocumentBack")}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setIdentityReview({
                                userId: verification.user_id,
                                fullName: verification.verified_full_name || "",
                                dateOfBirth: verification.verified_date_of_birth || "",
                                documentNumber: verification.verified_document_number || "",
                                nationality: verification.verified_nationality || "",
                                rejectionReason: verification.rejection_reason || "",
                              })}
                              className="min-h-11 rounded-full border border-[#DDE3EE] px-4 text-sm font-bold text-[#003893]"
                            >
                              {t("identity.review")}
                            </button>
                          </div>
                        </div>
                        {identityReview?.userId === verification.user_id && (
                          <form
                            onSubmit={(event) => event.preventDefault()}
                            className="mt-5 grid gap-4 rounded-[18px] border border-[#DDE3EE] bg-[#F8FAFD] p-4 md:p-5"
                          >
                            <div>
                              <h4 className="font-bold text-[#17253A]">{t("identity.reviewDetails")}</h4>
                              <p className="mt-1 text-xs leading-5 text-[#68737F]">{t("identity.reviewDetailsDesc")}</p>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                              <label className="grid gap-2 text-sm font-bold">
                                {t("identity.adminFullName")}
                                <input
                                  value={identityReview.fullName}
                                  onChange={(event)=>setIdentityReview(review=>({...review,fullName:event.target.value}))}
                                  required
                                  maxLength={120}
                                  className="min-h-12 rounded-xl border border-[#CDD6E5] bg-white px-4 font-normal outline-none focus:border-[#003893]"
                                />
                              </label>
                              <label className="grid gap-2 text-sm font-bold">
                                {t("identity.adminDob")}
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  placeholder="2082-10-15"
                                  pattern="[0-9]{4}-[0-9]{2}-[0-9]{2}"
                                  value={identityReview.dateOfBirth}
                                  onChange={(event)=>setIdentityReview(review=>({...review,dateOfBirth:event.target.value}))}
                                  required
                                  className="min-h-12 rounded-xl border border-[#CDD6E5] bg-white px-4 font-normal outline-none focus:border-[#003893]"
                                />
                              </label>
                              <label className="grid gap-2 text-sm font-bold">
                                {t("identity.adminDocumentNumber")}
                                <input
                                  value={identityReview.documentNumber}
                                  onChange={(event)=>setIdentityReview(review=>({...review,documentNumber:event.target.value}))}
                                  required
                                  maxLength={80}
                                  className="min-h-12 rounded-xl border border-[#CDD6E5] bg-white px-4 font-normal outline-none focus:border-[#003893]"
                                />
                              </label>
                              <label className="grid gap-2 text-sm font-bold">
                                {t("identity.adminNationality")}
                                <input
                                  value={identityReview.nationality}
                                  onChange={(event)=>setIdentityReview(review=>({...review,nationality:event.target.value}))}
                                  required
                                  maxLength={80}
                                  className="min-h-12 rounded-xl border border-[#CDD6E5] bg-white px-4 font-normal outline-none focus:border-[#003893]"
                                />
                              </label>
                            </div>
                            {/^[0-9]{4}-/.test(identityReview.dateOfBirth) &&
                              Number(identityReview.dateOfBirth.slice(0, 4)) > 2080 && (
                              <div className="rounded-xl border border-[#F1C4CE] bg-[#FFF5F7] p-3 text-sm text-[#A81832]">
                                <b>{t("identity.guardianRequired")}</b>
                              </div>
                            )}
                            <label className="grid gap-2 text-sm font-bold">
                              {t("identity.rejectionReason")}
                              <textarea
                                value={identityReview.rejectionReason}
                                onChange={(event)=>setIdentityReview(review=>({...review,rejectionReason:event.target.value}))}
                                rows={3}
                                maxLength={500}
                                placeholder={t("identity.rejectionReasonPlaceholder")}
                                className="rounded-xl border border-[#CDD6E5] bg-white px-4 py-3 font-normal outline-none focus:border-[#003893]"
                              />
                            </label>
                            <div className="flex flex-wrap justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setIdentityReview(null)}
                                className="min-h-11 rounded-full border border-[#DDE3EE] px-4 text-sm font-bold text-[#68737F]"
                              >
                                {t("common.close")}
                              </button>
                              {verification.status !== "rejected" && (
                                <button
                                  type="button"
                                  disabled={identityBusy === verification.user_id}
                                  onClick={() => reviewIdentity(verification, "rejected")}
                                  className="min-h-11 rounded-full bg-[#FDE8EC] px-5 text-sm font-bold text-[#A81832] disabled:opacity-60"
                                >
                                  {t("identity.reject")}
                                </button>
                              )}
                              {verification.status !== "verified" && (
                                <button
                                  type="button"
                                  disabled={
                                    identityBusy === verification.user_id ||
                                    (identityReview?.dateOfBirth &&
                                      Number(identityReview.dateOfBirth.slice(0, 4)) > 2080)
                                  }
                                  onClick={() => reviewIdentity(verification, "verified")}
                                  className="button-mint min-h-11 px-5 text-sm font-bold disabled:opacity-60"
                                >
                                  {t("identity.approve")}
                                </button>
                              )}
                            </div>
                          </form>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <EmptyState title={t("identity.noRequests")} icon="✓" />
              )}
            </div>
          </section>
        )}

        {activeTab === "identity" && role !== "admin" && (
          <div className="mt-6"><EmptyState title={t("admin.accessRequired")} actionLabel={t("common.back")} actionHref="/" icon="!" /></div>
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
