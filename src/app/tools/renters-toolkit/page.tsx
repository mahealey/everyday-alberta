import type { Metadata } from "next";
import Link from "next/link";
import { RentersToolkit } from "@/components/renters-toolkit";

export const metadata: Metadata = {
  title: "Renter's Toolkit",
  description:
    "Alberta tenancy rules in plain language: check a rent increase, work out move-out dates, log your rental's condition with photos, and write letters to your landlord.",
};

export default function RentersToolkitPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-soft print:hidden">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-sky-700">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/#housing" className="hover:text-sky-700">Housing</Link></li>
        </ol>
      </nav>
      <header className="mt-6 mb-8 max-w-3xl print:hidden">
        <h1 className="font-display text-4xl font-bold text-ink sm:text-5xl">Renter&apos;s Toolkit</h1>
        <p className="mt-3 text-lg text-ink-soft">
          Know your rights as an Alberta renter. Check a rent increase, plan your move-out, keep a photo record and
          write to your landlord.
        </p>
      </header>
      <RentersToolkit />
    </div>
  );
}
