"use client";

import Link from "next/link";
import { useLanguage } from "./language-provider";

export default function ReportCard({ report }) {
  const { lang } = useLanguage();
  const t = lang === "ne";
  return (
    <article className="rounded-2xl border border-[#E8DED5] bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap gap-2">
        <span className="rounded-full bg-[#EEF3FF] px-3 py-1 text-xs font-bold text-[#003893]">{report.scam_type}</span>
        {report.status === "verified" && <span className="rounded-full bg-[#E9F7EE] px-3 py-1 text-xs font-bold text-[#287A43]">✓ {t ? "स्वयमसेवकबाट प्रमाणित" : "Verified by volunteer"}</span>}
        {report.is_anonymous && <span className="rounded-full bg-[#F3EDF4] px-3 py-1 text-xs font-bold text-[#6E4B73]">{t ? "अज्ञात" : "Anonymous"}</span>}
      </div>
      <h3 className="text-lg font-bold"><Link className="hover:text-[#DC143C]" href={`/report/${report.id}`}>{report.title}</Link></h3>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#6D625C]">{report.description}</p>
      <div className="mt-4 flex items-center justify-between border-t border-[#F0EBE6] pt-3 text-xs text-[#7A6A63]">
        <span>{t ? "समावेश भएको" : "Reports"}: {report.me_too_count || 0}</span>
        <Link className="font-bold text-[#DC143C]" href={`/report/${report.id}`}>{t ? "पुरा पढ्नुहोस् →" : "Read full report →"}</Link>
      </div>
    </article>
  );
}
