import { createClient } from "@/utils/supabase/server";
import FeedClient from "@/components/feed-client";
import { Suspense } from "react";
import { connection } from "next/server";

export const instant = false;

function FeedFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="h-8 w-48 animate-pulse rounded bg-[#E8DED5]" />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-44 animate-pulse rounded-2xl bg-[#EEE7DF]" />
        ))}
      </div>
    </div>
  );
}

async function FeedContent({ searchParams }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("reports").select("*,comments(count)").in("status", ["open","verified"]).order("created_at", { ascending:false });
  if (params?.type) query = query.eq("scam_type", params.type);
  if (params?.q) query = query.or(`title.ilike.%${params.q}%,description.ilike.%${params.q}%`);
  const { data, error } = await query;
  return <FeedClient initialReports={data || []} error={error?.message || ""} />;
}

export default function FeedPage({ searchParams }) {
  return (
    <Suspense fallback={<FeedFallback />}>
      <FeedContent searchParams={searchParams} />
    </Suspense>
  );
}
