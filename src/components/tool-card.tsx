import Link from "next/link";
import { ToolIcon } from "@/components/icons";
import type { Tool } from "@/lib/tools";

const accent = {
  money: "bg-wheat-100 text-wheat-700",
  "daily-life": "bg-sky-100 text-sky-700",
  housing: "bg-rose-100 text-rose-700",
} as const;

export function StatusBadge({ status }: { status: Tool["status"] }) {
  if (status === "live")
    return (
      <span className="rounded-full bg-sky-700 px-2.5 py-1 text-xs font-semibold text-white">Ready to use</span>
    );
  return status === "in-progress" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-pine-50 px-2.5 py-1 text-xs font-semibold text-pine-700">
      <span className="h-1.5 w-1.5 rounded-full bg-pine-600" aria-hidden="true" />
      Being built now
    </span>
  ) : (
    <span className="rounded-full bg-snow px-2.5 py-1 text-xs font-semibold text-ink-soft ring-1 ring-line">
      Coming later
    </span>
  );
}

export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group relative flex h-full flex-col rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgba(15,27,45,0.04)] transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-[0_12px_32px_-12px_rgba(11,79,138,0.25)]"
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`grid h-12 w-12 place-items-center rounded-xl ${accent[tool.category]}`}>
          <ToolIcon name={tool.icon} className="h-6 w-6" />
        </span>
        <StatusBadge status={tool.status} />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-ink group-hover:text-sky-700">{tool.name}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{tool.tagline}</p>
      <span className="mt-auto pt-5 text-sm font-semibold text-sky-700">
        {tool.status === "live" ? "Open tool" : "Learn more"} <span aria-hidden="true" className="inline-block transition group-hover:translate-x-0.5">→</span>
      </span>
    </Link>
  );
}
