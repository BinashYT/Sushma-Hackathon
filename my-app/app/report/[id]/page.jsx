import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import ReportDetailView from "@/components/report-detail-view";

export const instant = false;

export async function generateMetadata({ params }) {
  const { id } = await params;
  let report = null;

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (supabaseUrl && supabaseKey) {
      const response = await fetch(
        `${supabaseUrl}/rest/v1/reports?select=title,description,scam_type,screenshot_url,status&id=eq.${encodeURIComponent(id)}&status=in.(open,verified)&limit=1`,
        {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
          cache: "force-cache",
        }
      );
      if (response.ok) {
        const rows = await response.json();
        report = Array.isArray(rows) ? rows[0] || null : null;
      }
    }
  } catch {
    report = null;
  }

  if (!report) return { title: "Report not found" };

  const title = `${report.title} | Cyber Chautari`;
  const description = `${report.scam_type ? `${report.scam_type} scam: ` : ""}${report.description?.slice(0, 160) || "Community scam warning"}`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: report.screenshot_url ? [{ url: report.screenshot_url }] : undefined,
    },
    twitter: {
      card: report.screenshot_url ? "summary_large_image" : "summary",
      title,
      description,
      images: report.screenshot_url ? [report.screenshot_url] : undefined,
    },
  };
}

export default async function ReportDetail({params}) {
  await connection();
  const {id}=await params; const supabase=await createClient();
  const {data:report}=await supabase.from("reports").select("*").eq("id",id).in("status",["open","verified"]).single();
  if(!report) notFound();
  const {data:comments}=await supabase.from("comments").select("*").eq("report_id",id).order("created_at",{ascending:false});
  return <ReportDetailView report={report} comments={comments || []} />;
}
