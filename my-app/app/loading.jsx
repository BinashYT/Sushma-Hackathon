import { CardSkeleton } from "@/components/ui/Skeleton";
export default function Loading(){return <div className="mx-auto max-w-6xl px-4 py-12"><div className="h-8 w-48 animate-pulse rounded bg-[#E8DED5]"/><div className="mt-6"><CardSkeleton count={3}/></div></div>}
