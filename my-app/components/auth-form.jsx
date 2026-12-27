
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";

import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";
import {
    isStrongPassword,
    getPasswordRequirements,
} from "@/lib/password-policy";

export default function AuthForm({ mode = "login" }) {
    const signup = mode === "signup";
    const { t } = useT();
    const router = useRouter();

    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [captchaToken, setCaptchaToken] = useState("");
    const captchaContainer = useRef(null);
    const captchaWidget = useRef(null);
    const captchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

    const renderCaptcha = useCallback(() => {
        if (
            !captchaSiteKey ||
            !captchaContainer.current ||
            !window.grecaptcha ||
            captchaWidget.current !== null
        ) {
            return;
        }

        captchaWidget.current = window.grecaptcha.render(captchaContainer.current, {
            sitekey: captchaSiteKey,
            callback: setCaptchaToken,
            "expired-callback": () => setCaptchaToken(""),
            "error-callback": () => setCaptchaToken(""),
        });
    }, [captchaSiteKey]);

    useEffect(() => {
        if (window.grecaptcha) {
            window.grecaptcha.ready(renderCaptcha);
        }
    }, [renderCaptcha]);

    async function verifyCaptcha() {
        if (!captchaSiteKey) {
            setError(t("auth.captchaMissing"));
            return false;
        }
        if (!captchaToken) {
            setError(t("auth.captchaRequired"));
            return false;
        }

        const response = await fetch("/api/verify-recaptcha", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: captchaToken }),
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
            setError(data.error || t("auth.captchaFailed"));
            if (window.grecaptcha && captchaWidget.current !== null) {
                window.grecaptcha.reset(captchaWidget.current);
                setCaptchaToken("");
            }
            return false;
        }
        return true;
    }

    function resetCaptcha() {
        if (window.grecaptcha && captchaWidget.current !== null) {
            window.grecaptcha.reset(captchaWidget.current);
        }
        setCaptchaToken("");
    }

    async function submit(e) {
        e.preventDefault();

        setBusy(true);
        setError("");
        setMessage("");

        if (signup && !termsAccepted) {
            setError(t("auth.termsRequired"));
            setBusy(false);
            return;
        }

        if (!(await verifyCaptcha())) {
            setBusy(false);
            return;
        }

        const supabase = createClient();
        const fd = new FormData(e.currentTarget);

        const submittedEmail = String(
            fd.get("email") || ""
        ).trim();

        const submittedPassword = String(
            fd.get("password") || ""
        );

        if (signup) {
            if (!isStrongPassword(submittedPassword, submittedEmail)) {
                setError(t("auth.passwordRequirements"));
                setBusy(false);
                return;
            }

            if (
                submittedPassword !==
                String(fd.get("confirm_password") || "")
            ) {
                setError(t("auth.resetMismatch"));
                setBusy(false);
                return;
            }
        }

        let result;

        if (signup) {
            result = await supabase.auth.signUp({
                email: submittedEmail,
                password: submittedPassword,
                options: {
                    data: {
                        display_name: fd.get("display_name"),
                        terms_accepted: true,
                        terms_accepted_at: new Date().toISOString(),
                        terms_version: "2026-12-27",
                    },
                    emailRedirectTo: `${window.location.origin}/profile/setup`,
                },
            });
        } else {
            result = await supabase.auth.signInWithPassword({
                email: submittedEmail,
                password: submittedPassword,
            });
        }

        if (result.error) {
            setError(result.error.message);
        } else if (signup && !result.data.session) {
            setMessage(t("auth.checkEmail"));
        } else {
            router.push("/profile/setup");
        }

        setBusy(false);
        resetCaptcha();
    }

    async function magic(e) {
        e.preventDefault();
        setBusy(true);
        setError("");
        setMessage("");

        if (signup && !termsAccepted) {
            setError(t("auth.termsRequired"));
            setBusy(false);
            return;
        }
        if (!(await verifyCaptcha())) {
            setBusy(false);
            return;
        }

        const supabase = createClient();

        const email = new FormData(e.currentTarget).get("email");

        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                emailRedirectTo: `${window.location.origin}/profile/setup`,
            },
        });

        if (error) {
            setError(error.message);
        } else {
            setMessage(t("auth.magicSent"));
        }
        setBusy(false);
        resetCaptcha();
    }

    async function googleSignIn() {
        if (signup && !termsAccepted) {
            setError(t("auth.termsRequired"));
            return;
        }

        setBusy(true);
        setError("");
        setMessage("");
        if (!(await verifyCaptcha())) {
            setBusy(false);
            return;
        }

        const supabase = createClient();

        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${window.location.origin}/auth/callback?next=/profile/setup`,
                queryParams: {
                    prompt: "select_account",
                },
            },
        });

        if (error) {
            setError(error.message);
            setBusy(false);
        }
    }

    return (
        <div className="w-full rounded-[14px] border border-[#E8DED5] bg-white p-6">
            <Script
                src="https://www.google.com/recaptcha/api.js"
                strategy="afterInteractive"
                onLoad={() => window.grecaptcha?.ready(renderCaptcha)}
            />

            {/* Error message */}
            {error && (
                <p className="mb-3 rounded-[10px] bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            {/* Success message */}
            {message && (
                <p className="mb-3 rounded-[10px] bg-green-50 p-3 text-sm text-green-700">
                    {message}
                </p>
            )}

            {/* Google authentication */}
            <button
                type="button"
                data-icon="G"
                onClick={googleSignIn}
                disabled={busy || !captchaToken || (signup && !termsAccepted)}
                className="button-ocean flex min-h-12 w-full items-center justify-center gap-1 px-5 font-bold disabled:opacity-60"
            >
                {t("auth.continueGoogle")}
            </button>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3 text-xs font-bold text-[#68737F]">
                <span className="h-px flex-1 bg-[#E8DED5]" />
                {t("auth.divider")}
                <span className="h-px flex-1 bg-[#E8DED5]" />
            </div>

            {/* Email and password authentication */}
            <form onSubmit={submit} className="grid gap-4">
                {/* Display name */}
                {signup && (
                    <label className="grid gap-1 text-sm font-bold">
                        {t("auth.displayName")}

                        <input
                            required
                            name="display_name"
                            className="min-h-12 rounded-[10px] border border-[#DDD3C8] px-4 font-normal"
                        />
                    </label>
                )}

                {/* Email */}
                <label className="grid gap-1 text-sm font-bold">
                    {t("auth.email")}

                    <input
                        required
                        type="email"
                        name="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="min-h-12 rounded-[10px] border border-[#DDD3C8] px-4 font-normal"
                    />
                </label>

                {/* Password */}
                <label className="grid gap-1 text-sm font-bold">
                    {t("auth.password")}

                    <input
                        required
                        type="password"
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={signup ? 12 : undefined}
                        autoComplete={
                            signup ? "new-password" : "current-password"
                        }
                        className="min-h-12 rounded-[10px] border border-[#DDD3C8] px-4 font-normal"
                    />
                </label>

                {/* Signup-specific fields */}
                {signup && (
                    <>
                        {/* Password requirements */}
                        <div className="grid grid-cols-1 gap-1 rounded-[10px] bg-[#F6F1EA] p-3 text-xs sm:grid-cols-2">
                            {getPasswordRequirements(password, email).map(
                                (requirement) => (
                                    <div
                                        key={requirement.id}
                                        className={
                                            requirement.met
                                                ? "font-bold text-[#287A43]"
                                                : "text-[#7A6A63]"
                                        }
                                    >
                                        {requirement.met ? "✓" : "○"}{" "}
                                        {t(
                                            `auth.password.${requirement.id}`
                                        )}
                                    </div>
                                )
                            )}
                        </div>

                        {/* Confirm password */}
                        <label className="grid gap-1 text-sm font-bold">
                            {t("auth.resetConfirmPassword")}

                            <input
                                required
                                type="password"
                                name="confirm_password"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                minLength={12}
                                autoComplete="new-password"
                                className="min-h-12 rounded-[10px] border border-[#DDD3C8] px-4 font-normal"
                            />
                        </label>
                    </>
                )}

                {signup && (
                    <label className="flex items-start gap-3 rounded-[10px] border border-[#DDD3C8] p-3 text-sm">
                        <input
                            type="checkbox"
                            name="terms_accepted"
                            checked={termsAccepted}
                            onChange={(event) => setTermsAccepted(event.target.checked)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-[#003893]"
                            required
                        />
                        <span>
                            {t("auth.termsAgree")}{" "}
                            <Link
                                href="/terms"
                                target="_blank"
                                className="font-bold text-[#003893] underline"
                            >
                                {t("auth.termsLink")}
                            </Link>
                            .
                        </span>
                    </label>
                )}

                <div>
                    <div ref={captchaContainer} />
                    {!captchaSiteKey && (
                        <p className="mt-2 text-xs text-[#A12727]">
                            {t("auth.captchaMissing")}
                        </p>
                    )}
                </div>

                {/* Forgot password */}
                {!signup && (
                    <div className="text-right">
                        <Link
                            href="/forgot-password"
                            className="text-sm font-bold text-[#003893] underline"
                        >
                            {t("auth.forgotPassword")}
                        </Link>
                    </div>
                )}

                {/* Main submit button */}
                <button
                    data-icon={signup ? "＋" : "→"}
                    disabled={
                        busy ||
                        !captchaToken ||
                        (signup && !termsAccepted) ||
                        (signup && !isStrongPassword(password, email))
                    }
                    className="button-sunrise min-h-12 px-5 font-bold disabled:opacity-60"
                >
                    {signup ? t("auth.create") : t("auth.login")}
                </button>
            </form>

            {/* Magic link divider */}
            <div className="my-5 border-t border-[#E8DED5]" />

            {/* Magic link authentication */}
            <form onSubmit={magic} className="flex gap-2">
                <input
                    required
                    type="email"
                    name="email"
                    placeholder={t("auth.magicPlaceholder")}
                    className="min-h-12 min-w-0 flex-1 rounded-[10px] border border-[#DDD3C8] px-4"
                />

                <button
                    data-icon="↗"
                    type="submit"
                    disabled={busy || !captchaToken || (signup && !termsAccepted)}
                    className="button-ocean min-h-12 px-4 text-sm font-bold"
                >
                    {t("auth.magic")}
                </button>
            </form>
        </div>
    );
}
