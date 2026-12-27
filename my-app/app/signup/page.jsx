"use client";
import Link from "next/link";import AuthForm from "@/components/auth-form";import {useT} from "@/lib/i18n/LanguageProvider";
export default function SignupPage(){const {t}=useT();return <div className="mx-auto w-full max-w-lg px-4 py-14"><h1 className="mb-6 text-center text-3xl font-bold">{t("auth.create")}</h1><AuthForm mode="signup"/><p className="mt-4 text-center text-sm">{t("auth.registered")} <Link className="font-bold text-[#003893] underline" href="/login">{t("auth.login")}</Link></p></div>}
