import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import ReportCard from "@/components/report-card";

export default async function Home() {
  const supabase = await createClient();
  const { data: reports } = await supabase.from("reports").select("*").in("status", ["open","verified"]).order("created_at", { ascending:false }).limit(3);
  const [reportCount, questionCount, answerCount] = await Promise.all([
    supabase.from("reports").select("*", { count:"exact", head:true }).in("status", ["open","verified"]),
    supabase.from("questions").select("*", { count:"exact", head:true }),
    supabase.from("answers").select("*", { count:"exact", head:true }),
  ]);
  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="max-w-3xl">
          <p className="mb-4 inline-block rounded-full bg-[#FDE8EC] px-4 py-1 text-sm font-bold text-[#DC143C]">साथै चेतावनी, साथै सुरक्षा</p>
          <h1 className="text-4xl font-bold leading-tight text-[#003893] md:text-6xl">Have you, or someone at home, ever received a message that felt off? Who did you ask?</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#5F646B]">तपाईंले ध्यान दियेपछि नयाँ कोही ठगीबाट बच्न सक्छ। यहाँ स्क्याम भनाइ पोस्ट गर्नुहोस्, प्रमाणित जवाफ खोज्नुहोस्।</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/report/new" className="rounded-full bg-[#DC143C] px-6 py-3 font-bold text-white">चेतावनी पोस्ट गर्नुहोस्</Link>
            <Link href="/ask" className="rounded-full border border-[#003893] px-6 py-3 font-bold text-[#003893]">यो वास्तविक हो?</Link>
          </div>
        </div>
      </section>
      <section className="border-y border-[#E8DED5] bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-[#E8DED5] px-4 md:grid-cols-4">
          {[[reportCount.count || 0,"चेतावनी साझा","Warnings shared"],[questionCount.count || 0,"प्रश्न सोधिएका","Questions asked"],[answerCount.count || 0,"जवाफ दिनु","Answers shared"],["< 1 hr","पहिलो जवाफ","First reply"]].map(([value,label,en]) => (
            <div key={label} className="bg-white px-4 py-6 text-center"><b className="block text-2xl text-[#003893]">{value}</b><span className="text-sm">{label}</span><small className="block text-xs text-[#8A7D75]">{en}</small></div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="mb-6 flex items-end justify-between"><div><p className="text-sm font-bold text-[#DC143C]">LIVE COMMUNITY FEED</p><h2 className="text-2xl font-bold">नयाँ चेतावनीहरू</h2></div><Link href="/feed" className="text-sm font-bold text-[#003893] underline">सबै हेर्नुहोस्</Link></div>
        <div className="grid gap-4 md:grid-cols-3">{reports?.map(report => <ReportCard key={report.id} report={report}/>)}</div>
      </section>
    </div>
  );
}
