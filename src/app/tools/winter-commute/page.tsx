import type { Metadata } from "next";
import Link from "next/link";
import { WinterCommute } from "@/components/winter-commute";

export const metadata: Metadata = {
  title: "Winter Commute Planner",
  description: "Pick your highway and get a simple answer: good to go, leave with caution, or consider waiting.",
};

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-sky-700">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/#daily-life" className="hover:text-sky-700">Daily life and safety</Link></li>
        </ol>
      </nav>
      <header className="mt-6 mb-8 max-w-3xl">
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">Winter Commute Planner</h1>
        <p className="mt-3 text-lg text-ink-soft">Pick your highway and get a simple answer: good to go, leave with caution, or consider waiting.</p>
      </header>
      <WinterCommute />
    </div>
  );
}
