import type { Metadata } from "next";
import Link from "next/link";
import { FirstHomeCalculator } from "@/components/first-home";

export const metadata: Metadata = {
  title: "First-Home Calculator",
  description:
    "Compare the true monthly cost of a first home across Alberta: mortgage, property tax, condo fees, utilities, insurance and commute.",
};

export default function FirstHomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-sky-700">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/#housing" className="hover:text-sky-700">Housing</Link></li>
        </ol>
      </nav>
      <header className="mt-6 mb-8 max-w-3xl">
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">First-Home Calculator</h1>
        <p className="mt-3 text-lg text-ink-soft">
          Compare up to three Alberta places side by side. See what a home really costs each month once you add property
          tax, utilities, insurance and your commute.
        </p>
      </header>
      <FirstHomeCalculator />
    </div>
  );
}
