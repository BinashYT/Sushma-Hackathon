"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/LanguageProvider";
import Badge from "./ui/Badge";

export default function ReportCard({ report }) {
  const { t } = useT();
  const commentCount = report.comments?.[0]?.count || 0;
  return (
    <article className="card-lift rounded-[20px] border border-[#E8DED5] bg-white p-5 shadow-[0_6px_22px_rgba(72,58,45,.05)]">
      <div className="mb-3 flex flex-wrap gap-2">
        <Badge tone="type">{report.scam_type}</Badge>
        {report.status === "verified" && <Badge tone="verified">✓ {t("badge.verified")}</Badge>}
        {report.is_anonymous && <Badge tone="anonymous">{t("badge.anonymous")}</Badge>}
      </div>
      <h3 className="text-lg font-bold leading-snug"><Link className="transition hover:text-[#DC143C]" href={`/report/${report.id}`}>{report.title}</Link></h3>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#6D625C]">{report.description}</p>
      <div className="mt-5 flex items-center gap-2 border-t border-[#F0EBE6] pt-4 text-xs text-[#7A6A63]">
        <Link href={`/report/${report.id}`} className="flex items-center gap-1.5 rounded-full bg-[#FFF1F3] px-3 py-2 font-bold text-[#DC143C]">
          <span aria-hidden="true">♡</span>{report.me_too_count || 0}
        </Link>
        <Link href={`/report/${report.id}#comments`} className="flex items-center gap-1.5 rounded-full px-2 py-2 font-bold text-[#5F6B75]">
          <span aria-hidden="true">◯</span>{commentCount}
        </Link>
        <Link className="ml-auto min-h-11 content-center font-bold text-[#003893]" href={`/report/${report.id}`}>{t("card.read")} →</Link>
      </div>
    </article>
  );
}
