"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";
import { isStrongPassword, getPasswordRequirements } from "@/lib/password-policy";

export default function ResetPasswordPage() {
  const { t } = useT();
  const [checking, setChecking] = useState(true);
  const [valid, setValid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setValid(Boolean(data.session));
        setChecking(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    const confirmPassword = String(form.get("confirm_password") || "");
    if (!isStrongPassword(password)) {
      setError(t("auth.passwordRequirements"));
      setBusy(false);
      return;
    }
    if (password !== confirmPassword) {
      setError(t("auth.resetMismatch"));
      setBusy(false);
      return;
    }

    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) setError(updateError.message);
    else setMessage(t("auth.resetUpdated"));
    setBusy(false);
  }

  if (checking) {
    return <div className="mx-auto max-w-md px-4 py-14 text-center text-sm text-[#68737F]">{t("check.loading")}</div>;
  }

  if (!valid) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 text-center">
        <h1 className="text-2xl font-bold">{t("auth.resetTitle")}</h1>
        <p className="mt-3 rounded-[10px] bg-red-50 p-4 text-sm text-red-700">{t("auth.resetInvalid")}</p>
        <Link className="mt-5 inline-block font-bold text-[#003893] underline" href="/forgot-password">{t("auth.resetSend")}</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="mb-6 text-center text-3xl font-bold">{t("auth.resetTitle")}</h1>
      <div className="rounded-[14px] border border-[#E8DED5] bg-white p-6">
        {error && <p className="mb-3 rounded-[10px] bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p className="mb-3 rounded-[10px] bg-green-50 p-3 text-sm text-green-700">{message}</p>}
        <form onSubmit={submit} className="grid gap-4">
          <label className="grid gap-1 text-sm font-bold">
            {t("auth.resetNewPassword")}
            <input required type="password" name="password" value={password} onChange={event=>setPassword(event.target.value)} minLength={12} autoComplete="new-password" className="min-h-12 rounded-[10px] border border-[#DDD3C8] px-4 font-normal" />
          </label>
          <div className="grid grid-cols-1 gap-1 rounded-[10px] bg-[#F6F1EA] p-3 text-xs sm:grid-cols-2">
            {getPasswordRequirements(password).map(requirement => (
              <div key={requirement.id} className={requirement.met ? "font-bold text-[#287A43]" : "text-[#7A6A63]"}>
                {requirement.met ? "✓" : "○"} {t(`auth.password.${requirement.id}`)}
              </div>
            ))}
          </div>
          <label className="grid gap-1 text-sm font-bold">
            {t("auth.resetConfirmPassword")}
            <input required type="password" name="confirm_password" value={confirmPassword} onChange={event=>setConfirmPassword(event.target.value)} minLength={12} autoComplete="new-password" className="min-h-12 rounded-[10px] border border-[#DDD3C8] px-4 font-normal" />
          </label>
          <button data-icon="✓" disabled={busy || Boolean(message) || !isStrongPassword(password) || password !== confirmPassword} className="button-sunrise min-h-12 px-5 font-bold disabled:opacity-60">
            {busy ? t("check.loading") : t("auth.resetUpdate")}
          </button>
        </form>
      </div>
      {message && <p className="mt-4 text-center text-sm"><Link className="font-bold text-[#003893] underline" href="/login">{t("auth.backToLogin")}</Link></p>}
    </div>
  );
}
