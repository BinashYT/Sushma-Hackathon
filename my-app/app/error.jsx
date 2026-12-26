"use client";
import {useT} from "@/lib/i18n/LanguageProvider";
export default function ErrorPage({reset}){const {t}=useT();return <div className="mx-auto max-w-md px-4 py-16 text-center"><h1 className="text-2xl font-bold">{t("common.error")}</h1><button data-icon="↺" onClick={()=>reset()} className="button-ocean mt-5 min-h-12 px-5 text-sm font-bold">{t("error.tryAgain")}</button></div>}
