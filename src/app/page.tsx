import Link from "next/link";
import { Landscape } from "@/components/landscape";
import { ToolCard } from "@/components/tool-card";
import { categories, tools } from "@/lib/tools";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-700 via-sky-600 to-sky-500 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-wheat-300/30 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-40 pt-16 sm:px-6 sm:pt-24 md:pb-52">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium ring-1 ring-white/25">
            Free tools for everyday Albertans
          </p>
          <h1 className="mt-6 max-w-3xl font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-6xl">
            Make life in Alberta a little <span className="text-wheat-300">simpler</span>.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-sky-50/90">
            Plain-language help with benefits, utility bills, insurance, housing and the road ahead,
            from Lethbridge to Grande Prairie.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/tools/benefit-finder"
              className="rounded-full bg-white px-6 py-3 font-semibold text-sky-800 shadow-lg shadow-sky-900/20 transition hover:bg-wheat-50"
            >
              Find benefits I qualify for
            </Link>
            <Link
              href="/tools/bill-optimizer"
              className="rounded-full px-6 py-3 font-semibold text-white ring-1 ring-white/50 transition hover:bg-white/10"
            >
              Check my power and gas rates
            </Link>
          </div>
        </div>
        <Landscape className="absolute inset-x-0 bottom-0 h-32 w-full md:h-44" />
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-4 pt-16 sm:px-6">
        {categories.map((c) => (
          <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className="scroll-mt-24">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 id={`${c.id}-title`} className="font-display text-2xl font-bold text-ink sm:text-3xl">
                  {c.name}
                </h2>
                <p className="mt-2 text-ink-soft">{c.blurb}</p>
              </div>
            </div>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {tools
                .filter((t) => t.category === c.id)
                .map((t) => (
                  <li key={t.slug}>
                    <ToolCard tool={t} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
