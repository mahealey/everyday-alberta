import type { Metadata } from "next";
import Link from "next/link";
import { InsuranceShopper } from "@/components/insurance-shopper";

export const metadata: Metadata = {
  title: "Insurance Shopper",
  description:
    "Auto and home insurance explained in plain language, renewal reminders so you shop around in time, and a hail-season checklist for Alberta.",
};

export default function InsuranceShopperPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-sky-700">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/#money" className="hover:text-sky-700">Money and cost of living</Link></li>
        </ol>
      </nav>
      <header className="mt-6 mb-8 max-w-3xl">
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">Insurance Shopper</h1>
        <p className="mt-3 text-lg text-ink-soft">
          Understand your auto and home coverage, track your renewal dates, and get ready for hail season.
        </p>
      </header>
      <InsuranceShopper />
    </div>
  );
}
