"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";
import ReportCard from "@/components/report-card";

export default function CheckPage() {
  const { t } = useT();
  const [tab, setTab] = useState("identity");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [securityResult, setSecurityResult] = useState(null);
  const [securityError, setSecurityError] = useState("");
  const [linkUrl, setLinkUrl] = useState("");

  async function checkIdentity(event) {
    event.preventDefault();
    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase.rpc("search_identifiers", { query: query.trim() });
    setResults(error ? [] : data || []);
    setBusy(false);
  }

  async function checkSecurity(event) {
    event.preventDefault();
    setBusy(true);
    setSecurityResult(null);
    setSecurityError("");

    try {
      const response = await fetch("/api/security-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          tab === "password"
            ? { type: "password", password }
            : tab === "email"
              ? { type: "email", email }
              : { type: "link", url: linkUrl }
        ),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t("security.error"));
      setSecurityResult(data);
      if (tab === "password") setPassword("");
    } catch (error) {
      setSecurityError(error.message || t("security.error"));
    } finally {
      setBusy(false);
    }
  }

  const tabs = [
    { id: "identity", label: t("check.identityTab") },
    { id: "link", label: t("security.linkTab") },
    { id: "password", label: t("security.passwordTab") },
    { id: "email", label: t("security.emailTab") },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <p className="font-bold text-[#DC143C]">{t("check.eyebrow")}</p>
      <h1 className="text-3xl font-bold">{t("check.title")}</h1>

      <div className="mt-6 flex max-w-full gap-1 overflow-x-auto rounded-xl border border-[#E8DED5] bg-[#F6F1EA] p-1" role="tablist">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => {
              setTab(item.id);
              setSecurityResult(null);
              setSecurityError("");
            }}
            className={`min-h-10 shrink-0 rounded-lg px-4 text-sm font-bold ${
              tab === item.id
                ? "border border-[#D8CABC] bg-white text-[#003893] shadow-sm"
                : "border border-transparent bg-transparent text-[#6D625C]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "identity" && (
        <>
          <form onSubmit={checkIdentity} className="mt-5 flex gap-2">
            <input value={query} onChange={(event) => setQuery(event.target.value)} required placeholder={t("check.placeholder")} className="min-h-12 min-w-0 flex-1 rounded-[10px] border border-[#DDD3C8] bg-white px-5" />
            <button data-icon="⌕" disabled={busy} className="button-ocean min-h-12 px-6 font-bold disabled:opacity-60">{busy ? t("check.loading") : t("check.button")}</button>
          </form>
          {results !== null && (
            <div className="mt-7">
              {results.length ? (
                <>
                  <div className="mb-4 rounded-xl bg-[#FFF1F3] p-4 text-[#A81832]"><b>{t("check.caution")}</b></div>
                  <div className="grid gap-4 md:grid-cols-2">{results.map((report) => <ReportCard key={report.id} report={report}/>)}</div>
                </>
              ) : (
                <div className="rounded-xl bg-[#E9F7EE] p-5 text-[#287A43]">
                  <b>{t("check.notFound")}</b>
                  <p className="mt-1 text-sm">{t("check.notSafe")}</p>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {tab === "link" && (
        <form onSubmit={checkSecurity} className="mt-5 rounded-2xl border border-[#E8DED5] bg-white p-5">
          <label className="block text-sm font-bold text-[#3D3430]">{t("security.linkLabel")}</label>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={linkUrl}
              onChange={(event) => setLinkUrl(event.target.value)}
              required
              placeholder={t("security.linkPlaceholder")}
              className="min-h-12 min-w-0 flex-1 rounded-[10px] border border-[#DDD3C8] bg-white px-5"
            />
            <button data-icon="⌕" disabled={busy} className="button-ocean min-h-12 px-5 font-bold disabled:opacity-60">
              {busy ? t("check.loading") : t("check.button")}
            </button>
          </div>
          <p className="mt-3 text-xs leading-5 text-[#7A6A63]">{t("security.linkPrivacy")}</p>

          {securityError && <div className="mt-4 rounded-xl border border-[#F1C8D0] bg-[#FFF1F3] p-4 text-sm font-bold text-[#A81832]">{securityError}</div>}

          {securityResult?.type === "link" && (
            <div className="mt-5 space-y-4">
              <div className={`rounded-xl p-5 ${
                securityResult.riskLevel === "high"
                  ? "border border-[#F1C8D0] bg-[#FFF1F3] text-[#A81832]"
                  : securityResult.riskLevel === "caution"
                    ? "border border-[#EACD88] bg-[#FFF8DF] text-[#806312]"
                    : "border border-[#CBE7D5] bg-[#E9F7EE] text-[#287A43]"
              }`}>
                <b className="block text-lg">
                  {securityResult.riskLevel === "high"
                    ? t("security.linkRiskHigh")
                    : securityResult.riskLevel === "caution"
                      ? t("security.linkRiskCaution")
                      : t("security.linkRiskLow")}
                </b>
                <p className="mt-1 text-sm">{t("security.linkDisclaimer")}</p>
                {securityResult.contentWarnings?.length > 0 && (
                  <>
                    <ul className="mt-3 list-disc pl-5 text-sm">
                      {securityResult.contentWarnings.map((warning) => <li key={warning}>{warning}</li>)}
                    </ul>
                    <p className="mt-3 text-xs opacity-80">{t("security.linkContentWarningDisclaimer")}</p>
                  </>
                )}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-[#E8DED5] p-4">
                  <p className="text-xs font-bold uppercase text-[#7A6A63]">{t("security.linkSite")}</p>
                  <p className="mt-1 font-bold break-all">{securityResult.title || securityResult.hostname}</p>
                  {securityResult.description && <p className="mt-2 text-sm text-[#6D625C]">{securityResult.description}</p>}
                  <p className="mt-2 text-xs text-[#7A6A63]">{securityResult.https ? t("security.linkHttpsYes") : t("security.linkHttpsNo")}</p>
                </div>
                <div className="rounded-xl border border-[#E8DED5] p-4">
                  <p className="text-xs font-bold uppercase text-[#7A6A63]">{t("security.linkDomain")}</p>
                  <p className="mt-1 font-bold break-all">{securityResult.domain}</p>
                  {securityResult.domainInfo?.registeredAt && (
                    <p className="mt-2 text-sm text-[#6D625C]">{t("security.linkRegistered")}: {new Date(securityResult.domainInfo.registeredAt).toLocaleDateString()}</p>
                  )}
                  {securityResult.domainInfo?.domainAgeDays !== null && (
                    <p className="mt-1 text-sm text-[#6D625C]">{t("security.linkAge")}: {securityResult.domainInfo.domainAgeDays} {t("security.linkDays")}</p>
                  )}
                  {securityResult.domainInfo?.registrar && (
                    <p className="mt-1 text-sm text-[#6D625C]">{t("security.linkRegistrar")}: {securityResult.domainInfo.registrar}</p>
                  )}
                </div>
                {securityResult.finalUrl !== securityResult.hostname && (
                  <div className="rounded-xl border border-[#E8DED5] p-4 md:col-span-2">
                    <p className="text-xs font-bold uppercase text-[#7A6A63]">{t("security.linkFinalUrl")}</p>
                    <p className="mt-1 break-all text-sm"><a className="text-[#003893] underline" href={securityResult.finalUrl} target="_blank" rel="noopener noreferrer">{securityResult.finalUrl}</a></p>
                    {securityResult.redirects.length > 0 && <p className="mt-2 text-xs text-[#7A6A63]">{securityResult.redirects.length} redirect(s)</p>}
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-[#F6F1EA] p-4 text-xs leading-5 text-[#6D625C]">
                <b>{t("security.linkSources")}</b>
                <div className="mt-1">
                  RDAP: {securityResult.sources.rdap ? t("security.linkAvailable") : t("security.linkUnavailable")}
                  {" · "}Google Safe Browsing: {securityResult.sources.googleSafeBrowsing ? t("security.linkAvailable") : t("security.linkNotConfigured")}
                  {" · "}VirusTotal: {securityResult.sources.virusTotal ? t("security.linkAvailable") : t("security.linkNotConfigured")}
                  {" · "}URLhaus: {securityResult.urlHaus?.listed
                    ? t("security.linkUrlHausListed")
                    : securityResult.urlHaus
                      ? t("security.linkUrlHausClear")
                      : t("security.linkUnavailable")}
                </div>
              </div>
            </div>
          )}
        </form>
      )}

      {(tab === "password" || tab === "email") && (
        <form onSubmit={checkSecurity} className="mt-5 rounded-2xl border border-[#E8DED5] bg-white p-5">
          <label className="block text-sm font-bold text-[#3D3430]">
            {tab === "password" ? t("security.passwordLabel") : t("security.emailLabel")}
          </label>
          <div className="mt-2 flex gap-2">
            {tab === "password" ? (
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="off"
                placeholder={t("security.passwordPlaceholder")}
                className="min-h-12 min-w-0 flex-1 rounded-[10px] border border-[#DDD3C8] bg-white px-5"
              />
            ) : (
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                placeholder={t("security.emailPlaceholder")}
                className="min-h-12 min-w-0 flex-1 rounded-[10px] border border-[#DDD3C8] bg-white px-5"
              />
            )}
            {tab === "password" && (
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="min-h-12 border border-[#DDD3C8] bg-[#F6F1EA] px-4 text-sm font-bold text-[#4D423D]" data-icon="">
                {showPassword ? t("security.hide") : t("security.show")}
              </button>
            )}
            <button data-icon="⌕" disabled={busy} className="button-ocean min-h-12 px-5 font-bold disabled:opacity-60">
              {busy ? t("check.loading") : t("check.button")}
            </button>
          </div>
          <p className="mt-3 text-xs leading-5 text-[#7A6A63]">{t(tab === "password" ? "security.passwordPrivacy" : "security.emailPrivacy")}</p>

          {securityError && <div className="mt-4 rounded-xl border border-[#F1C8D0] bg-[#FFF1F3] p-4 text-sm font-bold text-[#A81832]">{securityError}</div>}

          {securityResult && (
            <div className={`mt-4 rounded-xl p-5 ${securityResult.pwned ? "border border-[#F1C8D0] bg-[#FFF1F3] text-[#A81832]" : "border border-[#CBE7D5] bg-[#E9F7EE] text-[#287A43]"}`}>
              {securityResult.pwned ? (
                <>
                  <b className="block">{tab === "password" ? t("security.passwordFound") : t("security.emailFound")}</b>
                  {tab === "password" ? (
                    <p className="mt-1 text-sm">{t("security.passwordFoundDesc").replace("{count}", securityResult.count?.toLocaleString() || "0")}</p>
                  ) : (
                    <p className="mt-2 text-sm">{securityResult.breaches.join(", ")}</p>
                  )}
                </>
              ) : (
                <>
                  <b className="block">{tab === "password" ? t("security.passwordClear") : t("security.emailClear")}</b>
                  <p className="mt-1 text-sm">{t("security.clearDesc")}</p>
                </>
              )}
              <p className="mt-3 text-xs opacity-75">{t("security.source")}: {securityResult.source}</p>
            </div>
          )}
        </form>
      )}

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E8DED5] bg-white p-5">
          <h2 className="font-bold">{t("check.neverShare")}</h2>
          <p className="mt-2 text-sm leading-6 text-[#6D625C]">{t("check.neverShareDesc")}</p>
        </div>
        <div className="rounded-2xl border border-[#E8DED5] bg-white p-5">
          <h2 className="font-bold">{t("check.pause")}</h2>
          <p className="mt-2 text-sm leading-6 text-[#6D625C]">{t("check.pauseDesc")}</p>
        </div>
      </section>
    </div>
  );
}
