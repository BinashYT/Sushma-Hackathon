import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import ReportActions from "@/components/report-actions";

export default async function ReportDetail({params}) {
  const {id}=await params; const supabase=await createClient();
  const {data:report}=await supabase.from("reports").select("*").eq("id",id).in("status",["open","verified"]).single();
  if(!report) notFound();
  const {data:comments}=await supabase.from("comments").select("*").eq("report_id",id).order("created_at",{ascending:false});
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 rounded-2xl border border-[#E8DED5] bg-white p-6">
        <div className="mb-3 flex flex-wrap gap-2"><span className="rounded-full bg-[#EEF3FF] px-3 py-1 text-xs font-bold text-[#003893]">{report.scam_type}</span>{report.status==="verified"&&<span className="rounded-full bg-[#E9F7EE] px-3 py-1 text-xs font-bold text-[#287A43]">Verified by volunteer</span>}{report.is_anonymous&&<span className="rounded-full bg-[#F3EDF4] px-3 py-1 text-xs font-bold">Anonymous</span>}</div>
        <h1 className="text-3xl font-bold">{report.title}</h1><p className="mt-4 whitespace-pre-wrap leading-7 text-[#5F646B]">{report.description}</p>
        {report.scam_method&&<p className="mt-4 text-sm"><b>Method:</b> {report.scam_method}</p>}
        {report.screenshot_url&&<img src={report.screenshot_url} alt="Scam screenshot" className="mt-5 max-h-96 rounded-xl border object-contain"/>}
        {report.scammer_identifiers&&Object.keys(report.scammer_identifiers).length>0&&<div className="mt-5 rounded-xl bg-[#FFF1F3] p-4 text-sm"><b>Identifiers reported</b><pre className="mt-2 whitespace-pre-wrap">{JSON.stringify(report.scammer_identifiers,null,2)}</pre></div>}
        <p className="mt-5 text-sm font-bold text-[#DC143C]">Reports of this scam: {report.me_too_count||0}</p>
      </div>
      <div className="mb-5 rounded-xl border border-[#E8DED5] bg-[#EEF3FF] p-4"><b>Take action</b><p className="mt-1 text-sm">Report to Nepal Police Cyber Bureau:</p><a href="https://cyberbureau.gov.np" target="_blank" className="mt-2 inline-block font-bold text-[#003893] underline">cyberbureau.gov.np →</a><p className="mt-2 text-sm">National helpline: <a className="font-bold" href="tel:1145">1145</a></p></div>
      <ReportActions report={report} comments={comments||[]}/>
    </div>
  );
}
