"use client";

import ReportForm from "@/components/report-form";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function NewReportPage(){
 const {t}=useT();
 return <div className="mx-auto max-w-3xl px-4 py-10"><p className="font-bold text-[#DC143C]">{t("report.newEyebrow")}</p><h1 className="mb-6 text-3xl font-bold">{t("report.newTitle")}</h1><ReportForm/></div>
}
