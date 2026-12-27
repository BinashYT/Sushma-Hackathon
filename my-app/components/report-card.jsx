
"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/LanguageProvider";
import Badge from "./ui/Badge";
import ReportAdminControls from "./report-admin-controls";
import { useState } from "react";
import ShareProfileReport from "./share-profile-report";

export default function ReportCard({
  report,
  showAdminControls = true,
}) {
  const { t } = useT();

  const [currentReport, setCurrentReport] = useState(report);
  const [deleted, setDeleted] = useState(false);

  const commentCount = currentReport.comments?.[0]?.count || 0;

  if (deleted) return null;

  return (
    <article className="
      card-lift
      flex h-full min-w-0 flex-col
      overflow-hidden
      rounded-[20px]
      border border-[#E8DED5]
      bg-white
      p-4 sm:p-5
      shadow-[0_6px_22px_rgba(72,58,45,.05)]
    ">

      {/* Badges */}
      <div className="mb-3 flex min-w-0 flex-wrap gap-2">
        <Badge tone="type">
          {currentReport.scam_type}
        </Badge>

        {currentReport.status === "verified" && (
          <Badge tone="verified">
            ✓ {t("badge.verified")}
          </Badge>
        )}

        {currentReport.is_anonymous && (
          <Badge tone="anonymous">
            {t("badge.anonymous")}
          </Badge>
        )}

        {currentReport.status === "hidden" && (
          <Badge tone="status">
            {t("admin.hidden")}
          </Badge>
        )}

        {currentReport.status === "removed" && (
          <Badge tone="status">
            {t("admin.removed")}
          </Badge>
        )}
      </div>

      {/* Title */}
      <h3 className="
        min-w-0 break-words
        text-base sm:text-lg
        font-bold leading-snug
      ">
        <Link
          href={`/report/${currentReport.id}`}
          className="transition hover:text-[#DC143C]"
        >
          {currentReport.title}
        </Link>
      </h3>

      {/* Description */}
      <p className="
        mt-2 min-w-0
        line-clamp-3
        break-words
        text-sm leading-6
        text-[#6D625C]
      ">
        {currentReport.description}
      </p>

      {/* Bottom Actions */}
      <div className="mt-auto min-w-0 pt-5">

        <div className="
          flex min-w-0 flex-wrap
          items-center justify-between gap-2
          border-t border-[#F0EBE6]
          pt-4
        ">

          {/* Reactions */}
          <Link
            href={`/report/${currentReport.id}`}
            className="
              inline-flex h-10 shrink-0
              items-center justify-center gap-1.5
              rounded-full bg-[#FFF1F3]
              px-3 text-xs font-bold
              text-[#DC143C]
            "
          >
            <span aria-hidden="true">♡</span>
            {currentReport.me_too_count || 0}
          </Link>

          {/* Comments */}
          <Link
            href={`/report/${currentReport.id}#comments`}
            className="
              inline-flex h-10 shrink-0
              items-center justify-center gap-1.5
              rounded-full px-2
              text-xs font-bold
              text-[#5F6B75]
            "
          >
            <span aria-hidden="true">◯</span>
            {commentCount}
          </Link>

          {/* Share */}
          <ShareProfileReport
            title={currentReport.title}
            text={currentReport.description}
            url={`/report/${currentReport.id}`}
            label="report"
            compact
          />

        </div>

        {/* Read Report */}
        <div className="mt-3 flex justify-end">
          <Link
            href={`/report/${currentReport.id}`}
            className="
              button-ocean
              inline-flex min-h-10
              items-center justify-center
              rounded-full px-4
              text-center text-xs font-bold
              w-full
            "
          >
            {t("card.read")}
          </Link>
        </div>

      </div>

      {/* Admin Controls */}
      {showAdminControls && (
        <div className="
          mt-4 min-w-0
          border-t border-[#F0EBE6]
          pt-4
        ">
          <ReportAdminControls
            report={currentReport}
            onStatusChange={setCurrentReport}
            onDeleted={() => setDeleted(true)}
            compact
          />
        </div>
      )}

    </article>
  );
}
