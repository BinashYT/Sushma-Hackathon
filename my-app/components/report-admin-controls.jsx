"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";
import Toast from "./ui/Toast";

export default function ReportAdminControls({
  report,
  onStatusChange,
  onDeleted,
  compact = false,
}) {
  const { t } = useT();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [isAdmin, setIsAdmin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();
      setIsAdmin(profile?.role === "admin");
    });
  }, [supabase]);

  async function updateStatus(status) {
    setBusy(true);
    setError("");
    const patch = { status };
    if (status === "verified") {
      const { data } = await supabase.auth.getUser();
      patch.verified_at = new Date().toISOString();
      patch.verified_by = data.user?.id || null;
    }
    const { error: updateError } = await supabase
      .from("reports")
      .update(patch)
      .eq("id", report.id);
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    onStatusChange?.({ ...report, ...patch });
    setToast(t("admin.actionSaved"));
  }

  async function hideIdentifiers() {
    setBusy(true);
    setError("");
    const { error: updateError } = await supabase
      .from("reports")
      .update({ scammer_identifiers: {} })
      .eq("id", report.id);
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    onStatusChange?.({ ...report, scammer_identifiers: {} });
    setToast(t("admin.actionSaved"));
  }

  async function deleteReport() {
    if (!window.confirm(t("admin.deleteConfirm"))) return;
    setBusy(true);
    setError("");
    const { error: deleteError } = await supabase
      .from("reports")
      .delete()
      .eq("id", report.id);
    setBusy(false);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    onDeleted?.(report.id);
    if (!compact) router.push("/feed");
  }

  if (!isAdmin) return null;

  const btnClass =
    "before:hidden after:hidden inline-flex h-10 min-w-0 w-full items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold leading-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#003893]/30 disabled:pointer-events-none disabled:opacity-50";

  const statusBadgeClass =
    report.status === "verified"
      ? "bg-[#E9F7EE] text-[#1F6335] border-[#C6EBD2]"
      : report.status === "hidden"
        ? "bg-[#FFF6DE] text-[#80621D] border-[#F3DFA6]"
        : report.status === "removed"
          ? "bg-[#FDE8EC] text-[#A81832] border-[#F4C2CC]"
          : "bg-[#EEF3FF] text-[#003893] border-[#C9D8F8]";

  return (
    <>
      <div
        className={`${compact ? "mt-4" : "mt-5"} rounded-xl border border-[#DDE5F0] bg-[#F8FAFD] p-3.5`}
        aria-label={t("admin.title")}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#68737F]">
            {t("admin.controls")}
          </span>
          <span
            className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${statusBadgeClass}`}
          >
            {t(`admin.${report.status === "open" ? "open" : report.status}`)}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {report.status === "open" ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => updateStatus("verified")}
              className={`${btnClass} border-[#BFE5CD] bg-[#E9F7EE] text-[#1F6335] hover:bg-[#D8F0E1]`}
            >
              <span aria-hidden="true">✓</span>
              <span className="truncate">{t("admin.verify")}</span>
            </button>
          ) : report.status === "hidden" || report.status === "removed" ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => updateStatus("open")}
              className={`${btnClass} border-[#C9D8F8] bg-[#EEF3FF] text-[#003893] hover:bg-[#E0EAFF]`}
            >
              <span aria-hidden="true">↺</span>
              <span className="truncate">{t("admin.restore")}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => updateStatus("hidden")}
              className={`${btnClass} border-[#EED9A0] bg-[#FFF6DE] text-[#80621D] hover:bg-[#FBEEC9]`}
            >
              <span aria-hidden="true">◉</span>
              <span className="truncate">{t("admin.hide")}</span>
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={hideIdentifiers}
            className={`${btnClass} border-[#C9D8F8] bg-white text-[#003893] hover:bg-[#EEF3FF]`}
          >
            <span aria-hidden="true">◎</span>
            <span className="truncate">{t("admin.hideIdentifiers")}</span>
          </button>

          {report.status !== "removed" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => updateStatus("removed")}
              className={`${btnClass} border-[#F1C2CC] bg-[#FDE8EC] text-[#A81832] hover:bg-[#FAD6DE]`}
            >
              <span aria-hidden="true">−</span>
              <span className="truncate">{t("admin.remove")}</span>
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={deleteReport}
            className={`${btnClass} border-[#E5B8C2] bg-white text-[#A81832] hover:bg-[#FDE8EC]`}
          >
            <span aria-hidden="true">⌫</span>
            <span className="truncate">{t("admin.delete")}</span>
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs font-semibold text-[#A81832]">
          {error}
        </p>
      )}
      <Toast message={toast} onClose={() => setToast("")} />
    </>
  );
}