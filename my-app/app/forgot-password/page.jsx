"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function ForgotPasswordPage() {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    if (resetError) setError(resetError.message);
    else setMessage(t("auth.resetSent"));
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="mb-2 text-center text-3xl font-bold">{t("auth.resetTitle")}</h1>
      <p className="mb-6 text-center text-sm text-[#68737F]">{t("auth.resetDescription")}</p>
      <div className="rounded-[14px] border border-[#E8DED5] bg-white p-6">
        {error && <p className="mb-3 rounded-[10px] bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p className="mb-3 rounded-[10px] bg-green-50 p-3 text-sm text-green-700">{message}</p>}
        <form onSubmit={submit} className="grid gap-4">
          <label className="grid gap-1 text-sm font-bold">
            {t("auth.email")}
            <input required type="email" name="email" autoComplete="email" className="min-h-12 rounded-[10px] border border-[#DDD3C8] px-4 font-normal" />
          </label>
          <button data-icon="↗" disabled={busy} className="button-ocean min-h-12 px-5 font-bold disabled:opacity-60">
            {busy ? t("check.loading") : t("auth.resetSend")}
          </button>
        </form>
      </div>
      <p className="mt-4 text-center text-sm">
        <Link className="font-bold text-[#003893] underline" href="/login">{t("auth.backToLogin")}</Link>
      </p>
    </div>
  );
}
