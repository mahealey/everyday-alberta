import type { Metadata } from "next";
import Link from "next/link";
import { BenefitFinder } from "@/components/benefit-finder";

export const metadata: Metadata = {
  title: "Benefit Finder",
  description:
    "Answer a few questions to see the federal, Alberta and city programs you may qualify for, with deadlines and links to apply.",
};

export default function BenefitFinderPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-sky-700">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/#money" className="hover:text-sky-700">Money and cost of living</Link></li>
        </ol>
      </nav>
      <header className="mt-6 mb-8">
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">Benefit Finder</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">
          Answer five quick questions to see the federal, Alberta and city programs you may qualify for, and when to apply.
        </p>
      </header>
      <BenefitFinder />
    </div>
  );
}
