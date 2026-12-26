"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/LanguageProvider";
export default function NotFound(){
  const {t}=useT();
  return <div className="mx-auto max-w-md px-4 py-16 text-center"><h1 className="text-2xl font-bold">404</h1><p className="mt-3 font-bold">{t("notFound.title")}</p><Link href="/" className="mt-5 inline-flex min-h-12 items-center rounded-full bg-[#003893] px-5 text-sm font-bold text-white">{t("common.back")}</Link></div>
}
