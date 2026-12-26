export function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-4 md:grid-cols-3" aria-label="Loading">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse rounded-[20px] border border-[#E8DED5] bg-white p-5">
          <div className="h-5 w-24 rounded-full bg-[#EEE7DF]" />
          <div className="mt-5 h-6 w-3/4 rounded bg-[#EEE7DF]" />
          <div className="mt-3 h-16 rounded bg-[#F3EFEA]" />
        </div>
      ))}
    </div>
  );
}
