import Link from "next/link";
import { WildRoseMark } from "@/components/icons";
import { categories, tools } from "@/lib/tools";

export function SiteFooter() {
  return (
    <footer className="print:hidden mt-24 bg-sky-900 text-sky-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <div className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <WildRoseMark className="h-7 w-7" /> Everyday Alberta
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-sky-200">
            Free, plain-language tools for everyday Albertans. Independent project, not affiliated with
            the Government of Alberta. Always confirm details with the official source before you act.
          </p>
        </div>
        {categories.map((c) => (
          <div key={c.id}>
            <h2 className="text-sm font-semibold text-white">{c.name}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {tools
                .filter((t) => t.category === c.id)
                .map((t) => (
                  <li key={t.slug}>
                    <Link href={`/tools/${t.slug}`} className="text-sky-200 hover:text-white">
                      {t.name}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-sky-200">
        Made in Alberta for Albertans · Everyday Alberta
      </div>
    </footer>
  );
}
