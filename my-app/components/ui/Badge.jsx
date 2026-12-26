export default function Badge({ tone = "type", children, className = "" }) {
  const tones = {
    type: "bg-[#EEF3FF] text-[#003893]",
    verified: "bg-[#E9F7EE] text-[#287A43]",
    anonymous: "bg-[#F3EDF4] text-[#6E4B73]",
    status: "bg-[#FFF1F3] text-[#A81832]",
  };
  return (
    <span className={`inline-flex min-h-7 items-center rounded-full px-3 py-1 text-xs font-bold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
