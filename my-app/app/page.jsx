import { createClient } from "@/utils/supabase/server";
import LandingPage from "@/components/landing-page";
import { connection } from "next/server";

export const instant = false;

export default async function Home() {
  await connection();
  const supabase = await createClient();
  const { data: reports } = await supabase
    .from("reports")
    .select("*")
    .in("status", ["open", "verified"])
    .order("created_at", { ascending: false })
    .limit(3);

  const [reportCount, questionCount, volunteerCount] = await Promise.all([
    supabase.from("reports").select("*", { count: "exact", head: true }).in("status", ["open", "verified"]),
    supabase.from("questions").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }).in("role", ["volunteer", "admin"]),
  ]);

  return (
    <LandingPage
      reports={reports || []}
      counts={{
        warnings: reportCount.count || 0,
        questions: questionCount.count || 0,
        volunteers: volunteerCount.count || 0,
      }}
    />
  );
}
