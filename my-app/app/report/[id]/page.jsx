import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import ReportDetailView from "@/components/report-detail-view";

export const instant = false;

export default async function ReportDetail({params}) {
  await connection();
  const {id}=await params; const supabase=await createClient();
  const {data:report}=await supabase.from("reports").select("*").eq("id",id).in("status",["open","verified"]).single();
  if(!report) notFound();
  const {data:comments}=await supabase.from("comments").select("*").eq("report_id",id).order("created_at",{ascending:false});
  return <ReportDetailView report={report} comments={comments || []} />;
}
