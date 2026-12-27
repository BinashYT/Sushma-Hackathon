"use client";
import Link from "next/link";import AuthForm from "@/components/auth-form";import {useT} from "@/lib/i18n/LanguageProvider";
export default function LoginPage(){const {t}=useT();return <div className="mx-auto w-full max-w-lg px-4 py-14"><h1 className="mb-6 text-center text-3xl font-bold">{t("auth.login")}</h1><AuthForm mode="login"/><p className="mt-4 text-center text-sm">{t("auth.noAccount")} <Link className="font-bold text-[#003893] underline" href="/signup">{t("auth.signup")}</Link></p></div>}
