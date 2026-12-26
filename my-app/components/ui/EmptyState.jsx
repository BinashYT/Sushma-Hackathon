import Link from "next/link";

export default function EmptyState({ title, actionLabel, actionHref, icon = "!" }) {
  return (
    <div className="rounded-[20px] border border-dashed border-[#D8CABC] bg-white px-6 py-12 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#FFF1F3] text-xl font-bold text-[#DC143C]" aria-hidden="true">{icon}</span>
      <p className="mt-4 font-bold text-[#5F646B]">{title}</p>
      {actionHref && (
        <Link href={actionHref} data-icon="＋" className="action-link button-sunrise mt-5 inline-flex min-h-11 items-center px-5 py-2 text-sm font-bold">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
