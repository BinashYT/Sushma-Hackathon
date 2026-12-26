"use client";
export default function ErrorPage({reset}){return <div className="mx-auto max-w-md px-4 py-16 text-center"><h1 className="text-2xl font-bold">Something went wrong / त्रुटि भयो</h1><p className="mt-3 text-[#6D625C]">Please try again.</p><button onClick={()=>reset()} className="mt-5 rounded-full bg-[#003893] px-5 py-3 text-sm font-bold text-white">Try again</button></div>}
