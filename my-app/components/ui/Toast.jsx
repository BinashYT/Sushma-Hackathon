"use client";

import { useT } from "@/lib/i18n/LanguageProvider";

export default function Toast({ message, tone = "success", onClose }) {
  const { t } = useT();
  if (!message) return null;
  const toneClass = tone === "error" ? "border-red-200 bg-red-50 text-red-800" : "border-green-200 bg-green-50 text-green-800";
  return (
    <div role="status" className={`fixed bottom-5 left-1/2 z-50 flex min-h-12 -translate-x-1/2 items-center gap-4 rounded-full border px-5 py-3 shadow-lg ${toneClass}`}>
      <span>{message}</span>
      {onClose && <button type="button" data-icon="×" onClick={onClose} className="min-h-11 min-w-11 font-bold" aria-label={t("common.close")}></button>}
    </div>
  );
}
