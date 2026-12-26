import { createClient } from "@/utils/supabase/server";
import FeedClient from "@/components/feed-client";

export default async function FeedPage({ searchParams }) {
  const params = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("reports").select("*").in("status", ["open","verified"]).order("created_at", { ascending:false });
  if (params?.type) query = query.eq("scam_type", params.type);
  if (params?.q) query = query.or(`title.ilike.%${params.q}%,description.ilike.%${params.q}%`);
  const { data, error } = await query;
  return <FeedClient initialReports={data || []} error={error?.message || ""} />;
}
