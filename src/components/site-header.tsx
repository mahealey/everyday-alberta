import Link from "next/link";
import { WildRoseMark } from "@/components/icons";
import { categories } from "@/lib/tools";

export function SiteHeader() {
  return (
    <header className="print:hidden sticky top-0 z-40 border-b border-line/80 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-bold text-sky-800">
          <WildRoseMark className="h-8 w-8" />
          <span>
            Everyday <span className="text-rose-600">Alberta</span>
          </span>
        </Link>
        <nav aria-label="Tool categories" className="hidden md:block">
          <ul className="flex items-center gap-1 text-sm font-medium text-ink-soft">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/#${c.id}`}
                  className="rounded-full px-3 py-2 transition-colors hover:bg-sky-50 hover:text-sky-700"
                >
                  {c.name.replace(" and cost of living", "").replace(" and safety", "")}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link
          href="/tools/benefit-finder"
          className="rounded-full bg-sky-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sky-800"
        >
          Find benefits
        </Link>
      </div>
    </header>
  );
}
