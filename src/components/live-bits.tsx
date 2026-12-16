"use client";

import type { Alert } from "@/lib/eccc";

export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleString("en-CA", { timeZone: "America/Edmonton", weekday: "short", hour: "numeric", minute: "2-digit" });

const colour: Record<string, string> = {
  red: "border-rose-300 bg-rose-50 text-rose-800",
  orange: "border-wheat-300 bg-wheat-50 text-wheat-700",
  yellow: "border-wheat-100 bg-wheat-50 text-wheat-700",
  grey: "border-line bg-snow text-ink",
};

export function AlertCard({ a }: { a: Alert }) {
  const c = colour[(a.colour || "").toLowerCase()] ?? colour.grey;
  return (
    <li className={`rounded-2xl border p-4 ${c}`}>
      <p className="font-semibold">{a.name}</p>
      <p className="text-sm opacity-80">
        {a.area}
        {a.expires && ` · until ${fmtTime(a.expires)}`}
      </p>
      {a.text && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-medium">Read the full alert</summary>
          <p className="mt-2 whitespace-pre-line leading-relaxed">{a.text}</p>
        </details>
      )}
    </li>
  );
}

export function Loading({ label }: { label: string }) {
  return (
    <div role="status" className="flex items-center gap-3 text-ink-soft">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-sky-200 border-t-sky-700" aria-hidden="true" />
      {label}
    </div>
  );
}

export function SourceNote({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 text-xs text-ink-soft">{children}</p>;
}
