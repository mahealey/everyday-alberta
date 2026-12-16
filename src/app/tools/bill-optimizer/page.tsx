import type { Metadata } from "next";
import Link from "next/link";
import { BillOptimizer } from "@/components/bill-optimizer";

export const metadata: Metadata = {
  title: "Bill Optimizer",
  description:
    "Compare Alberta's default electricity and natural gas rates with fixed-rate offers, and get a heads-up before your contract renews.",
};

export default function BillOptimizerPage() {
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
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">Bill Optimizer</h1>
        <p className="mt-3 text-lg text-ink-soft">
          Default rate or fixed contract? Enter a few numbers from your power and gas bills to see what each option
          would cost you over a year.
        </p>
      </header>
      <BillOptimizer />
    </div>
  );
}
