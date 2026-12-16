import type { Metadata } from "next";
import Link from "next/link";
import { HealthcareNavigator } from "@/components/healthcare-navigator";

export const metadata: Metadata = {
  title: "Healthcare Navigator",
  description:
    "Find the right place for care in Alberta: pharmacist, Health Link 811, family doctor, urgent care or emergency, plus wait times and doctors taking new patients.",
};

export default function HealthcareNavigatorPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-sky-700">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/#daily-life" className="hover:text-sky-700">Daily life and safety</Link></li>
        </ol>
      </nav>
      <header className="mt-6 mb-8 max-w-3xl">
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">Healthcare Navigator</h1>
        <p className="mt-3 text-lg text-ink-soft">
          Not every problem needs the ER. Answer two quick questions to find the fastest right place for care.
        </p>
      </header>
      <HealthcareNavigator />
    </div>
  );
}
