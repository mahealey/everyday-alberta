import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ToolIcon } from "@/components/icons";
import { StatusBadge } from "@/components/tool-card";
import { categories, getTool, tools } from "@/lib/tools";

export function generateStaticParams() {
  return tools.filter((t) => t.status !== "live").map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tools/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  return tool ? { title: tool.name, description: tool.description } : {};
}

export default async function ToolPage({ params }: PageProps<"/tools/[slug]">) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const category = categories.find((c) => c.id === tool.category)!;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-sky-700">Home</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/#${category.id}`} className="hover:text-sky-700">{category.name}</Link>
          </li>
        </ol>
      </nav>

      <div className="mt-8 rounded-3xl border border-line bg-white p-8 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sky-100 text-sky-700">
            <ToolIcon name={tool.icon} className="h-7 w-7" />
          </span>
          <StatusBadge status={tool.status} />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold text-ink sm:text-4xl">{tool.name}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">{tool.description}</p>

        <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-ink-soft">What it will do</h2>
        <ul className="mt-3 space-y-2">
          {tool.highlights.map((h) => (
            <li key={h} className="flex gap-3">
              <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-rose-500" />
              <span>{h}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 rounded-2xl bg-wheat-50 p-5 text-sm leading-relaxed text-wheat-700 ring-1 ring-wheat-100">
          {tool.status === "in-progress"
            ? "This tool is being built right now and will be ready here soon."
            : "This tool is on our roadmap. Check back later."}
        </div>
      </div>

      <p className="mt-8 text-center">
        <Link href="/" className="font-semibold text-sky-700 hover:text-sky-800">← Back to all tools</Link>
      </p>
    </div>
  );
}
