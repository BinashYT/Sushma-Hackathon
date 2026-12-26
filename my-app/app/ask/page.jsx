"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useT } from "@/lib/i18n/LanguageProvider";
import QuestionForm from "@/components/question-form";
import EmptyState from "@/components/ui/EmptyState";

export default function AskPage() {
  const { t } = useT();
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.from("questions").select("*").order("created_at", { ascending: false }).then(({ data, error }) => {
      setQuestions(data || []);
      if (error) setError(error.message);
    });
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-7"><p className="font-bold text-[#DC143C]">{t("ask.eyebrow")}</p><h1 className="text-3xl font-bold">{t("ask.title")}</h1><p className="mt-2 text-[#6D625C]">{t("ask.description")}</p></div>
      <div className="grid gap-8 md:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          {error && <p className="text-red-700">{error}</p>}
          {questions.length ? questions.map(q => (
            <Link key={q.id} href={`/ask/${q.id}`} className="block rounded-2xl border border-[#E8DED5] bg-white p-5">
              <span className="text-xs font-bold text-[#DC143C]">{q.is_anonymous ? t("ask.anonymous") : t("ask.community")}</span>
              <h2 className="mt-2 text-lg font-bold">{q.title}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-[#6D625C]">{q.body}</p>
            </Link>
          )) : <EmptyState title={t("ask.empty")} actionLabel={t("ask.submit")} actionHref="#question-form" icon="?" />}
        </div>
        <div id="question-form"><QuestionForm /></div>
      </div>
    </div>
  );
}
