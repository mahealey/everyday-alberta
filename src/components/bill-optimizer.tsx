"use client";

import { useEffect, useState } from "react";
import {
  type ElectricArea,
  type GasArea,
  MARKET_SOURCE_URL,
  RATES_CHECKED,
  UCA_COMPARISON_URL,
  UCA_DEFAULT_RATES_URL,
  daysUntil,
  electricAreas,
  electricCost,
  gasAreas,
  gasCost,
  gasDefaultAverage,
  marketRange,
  renewalIcs,
} from "@/lib/energy";

const STORAGE_KEY = "ea.bill-optimizer";

type PlanInput = { kind: "default" | "fixed"; rate: string; fee: string; endDate: string };
type OfferInput = { rate: string; fee: string };

type State = {
  electricArea: ElectricArea;
  kwh: string;
  electricPlan: PlanInput;
  electricOffer: OfferInput;
  gasArea: GasArea;
  gj: string;
  gasPlan: PlanInput;
  gasOffer: OfferInput;
};

const initial: State = {
  electricArea: "enmax",
  kwh: "600",
  electricPlan: { kind: "default", rate: "", fee: "", endDate: "" },
  electricOffer: { rate: "", fee: "" },
  gasArea: "atco",
  gj: "110",
  gasPlan: { kind: "default", rate: "", fee: "", endDate: "" },
  gasOffer: { rate: "", fee: "" },
};

const fee = (n: number) => `$${n.toFixed(2)}`;
const money = (n: number) => n.toLocaleString("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });
const num = (s: string) => (s.trim() === "" || Number.isNaN(Number(s)) ? null : Number(s));
const fmtDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric" });

export function BillOptimizer() {
  const [s, setS] = useState<State>(initial);
  const [tab, setTab] = useState<"electricity" | "gas">("electricity");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore saved inputs once on mount
      if (saved) setS({ ...initial, ...JSON.parse(saved) });
    } catch {}
  }, []);

  const set = (patch: Partial<State>) =>
    setS((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });

  return (
    <div className="space-y-8">
      <Renewals s={s} />

      <div role="tablist" aria-label="Utility" className="inline-flex rounded-full bg-white p-1 ring-1 ring-line">
        {(["electricity", "gas"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            id={`tab-${t}`}
            aria-selected={tab === t}
            aria-controls={`panel-${t}`}
            onClick={() => setTab(t)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              tab === t ? "bg-sky-700 text-white shadow-sm" : "text-ink-soft hover:text-sky-700"
            }`}
          >
            {t === "electricity" ? "⚡ Electricity" : "🔥 Natural gas"}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "electricity" ? <Electricity s={s} set={set} /> : <Gas s={s} set={set} />}
      </div>

      <UploadTeaser />
      <Explainer />

      <p className="rounded-2xl bg-wheat-50 p-5 text-sm leading-relaxed text-wheat-700 ring-1 ring-wheat-100">
        Estimates cover the energy charge and any admin fee you enter. Default-rate providers also charge a monthly admin fee, which isn&apos;t included here, so check yours on your bill. Delivery charges, riders and taxes are set by your
        distribution utility and are the same no matter which retailer you choose. Default rates are from the{" "}
        <a className="font-semibold underline" href={UCA_DEFAULT_RATES_URL} target="_blank" rel="noopener noreferrer">
          Utilities Consumer Advocate
        </a>
        , checked {fmtDate(RATES_CHECKED)}. Your inputs stay in this browser.
      </p>
    </div>
  );
}

/* ---------------- Electricity ---------------- */

function Electricity({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  const area = electricAreas[s.electricArea];
  const kwh = num(s.kwh) ?? 0;
  const planRate = s.electricPlan.kind === "default" ? area.rolr2026 : num(s.electricPlan.rate);
  const planFee = s.electricPlan.kind === "default" ? 0 : num(s.electricPlan.fee) ?? 0;
  const offerRate = num(s.electricOffer.rate);
  const offerFee = num(s.electricOffer.fee) ?? 0;

  const rows: Row[] = [
    planRate != null && {
      label: s.electricPlan.kind === "default" ? "Your plan: default rate (2026)" : "Your current fixed contract",
      sub: `${planRate.toFixed(2)}¢/kWh${planFee ? ` + ${fee(planFee)}/mo fee` : ""}`,
      value: electricCost(kwh, planRate, planFee),
      tone: "you" as const,
    },
    {
      label: "Default rate from Jan 1, 2027",
      sub: `${area.rolr2027.toFixed(2)}¢/kWh, locked until Dec 31, 2028`,
      value: electricCost(kwh, area.rolr2027),
      tone: "default" as const,
    },
    offerRate != null && {
      label: "Offer you're considering",
      sub: `${offerRate.toFixed(2)}¢/kWh${offerFee ? ` + ${fee(offerFee)}/mo fee` : ""}`,
      value: electricCost(kwh, offerRate, offerFee),
      tone: "offer" as const,
    },
    {
      label: "Typical 12-month fixed offers",
      sub: `${marketRange.electricity.low}¢ to ${marketRange.electricity.high}¢/kWh, as of ${marketRange.electricity.asOf}`,
      value: electricCost(kwh, marketRange.electricity.low),
      high: electricCost(kwh, marketRange.electricity.high),
      tone: "market" as const,
    },
  ].filter(Boolean) as Row[];

  const best = rows.filter((r) => r.tone !== "market").reduce((a, b) => (b.value < a.value ? b : a));
  const yours = rows.find((r) => r.tone === "you");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card title="Your electricity">
        <Select
          label="Your area"
          value={s.electricArea}
          onChange={(v) => set({ electricArea: v as ElectricArea })}
          options={Object.entries(electricAreas).map(([k, a]) => [k, `${a.label} (${a.region.split(" outside")[0]})`])}
          hint={area.region}
        />
        <NumberField
          label="Monthly use"
          unit="kWh"
          value={s.kwh}
          onChange={(v) => set({ kwh: v })}
          hint="Find it on your bill. A typical Alberta home uses about 600 kWh a month."
        />
        <PlanFields
          plan={s.electricPlan}
          unit="¢/kWh"
          onChange={(p) => set({ electricPlan: p })}
          defaultNote={`You pay the Rate of Last Resort: ${area.rolr2026}¢/kWh until Dec 31, 2026.`}
        />
        <OfferFields offer={s.electricOffer} unit="¢/kWh" onChange={(o) => set({ electricOffer: o })} />
      </Card>

      <Comparison
        rows={rows}
        verdict={verdict(yours, best, "electricity")}
        footnote={
          <>
            The default rate drops to {area.rolr2027}¢/kWh on January 1, 2027 and stays there for two years, so it now
            works like a 2-year fixed price with no exit fee. Compare named retailer offers in the{" "}
            <a className="font-semibold text-sky-700 underline" href={UCA_COMPARISON_URL} target="_blank" rel="noopener noreferrer">
              UCA cost comparison tool
            </a>
            . Market range from{" "}
            <a className="font-semibold text-sky-700 underline" href={MARKET_SOURCE_URL} target="_blank" rel="noopener noreferrer">
              BillRobin
            </a>
            .
          </>
        }
      />
    </div>
  );
}

/* ---------------- Gas ---------------- */

function Gas({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  const area = gasAreas[s.gasArea];
  const gj = num(s.gj) ?? 0;
  const avg = gasDefaultAverage(s.gasArea);
  const planRate = s.gasPlan.kind === "default" ? avg : num(s.gasPlan.rate);
  const planFee = s.gasPlan.kind === "default" ? 0 : num(s.gasPlan.fee) ?? 0;
  const offerRate = num(s.gasOffer.rate);
  const offerFee = num(s.gasOffer.fee) ?? 0;
  const max = Math.max(...area.monthly2026);
  const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

  const rows: Row[] = [
    s.gasPlan.kind === "fixed" && planRate != null && {
      label: "Your current fixed contract",
      sub: `$${planRate.toFixed(2)}/GJ${planFee ? ` + ${fee(planFee)}/mo fee` : ""}`,
      value: gasCost(gj, planRate, planFee),
      tone: "you" as const,
    },
    {
      label: s.gasPlan.kind === "default" ? "Your plan: default rate" : "Default rate",
      sub: `2026 average about $${avg.toFixed(2)}/GJ, weighted to winter use. Changes monthly.`,
      value: gasCost(gj, avg),
      tone: s.gasPlan.kind === "default" ? ("you" as const) : ("default" as const),
    },
    offerRate != null && {
      label: "Offer you're considering",
      sub: `$${offerRate.toFixed(2)}/GJ${offerFee ? ` + ${fee(offerFee)}/mo fee` : ""}`,
      value: gasCost(gj, offerRate, offerFee),
      tone: "offer" as const,
    },
    {
      label: "Typical 12-month fixed offers",
      sub: `$${marketRange.gas.low} to $${marketRange.gas.high}/GJ, as of ${marketRange.gas.asOf}`,
      value: gasCost(gj, marketRange.gas.low),
      high: gasCost(gj, marketRange.gas.high),
      tone: "market" as const,
    },
  ].filter(Boolean) as Row[];

  const best = rows.filter((r) => r.tone !== "market").reduce((a, b) => (b.value < a.value ? b : a));
  const yours = rows.find((r) => r.tone === "you");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card title="Your natural gas">
        <Select
          label="Your gas utility"
          value={s.gasArea}
          onChange={(v) => set({ gasArea: v as GasArea })}
          options={Object.entries(gasAreas).map(([k, a]) => [k, a.label])}
          hint={area.region}
        />
        <NumberField
          label="Yearly use"
          unit="GJ"
          value={s.gj}
          onChange={(v) => set({ gj: v })}
          hint="Many Alberta homes use 90 to 130 GJ a year. Add up 12 bills, or check your annual summary."
        />
        <PlanFields
          plan={s.gasPlan}
          unit="$/GJ"
          onChange={(p) => set({ gasPlan: p })}
          defaultNote="You pay the regulated default rate, which changes every month."
        />
        <OfferFields offer={s.gasOffer} unit="$/GJ" onChange={(o) => set({ gasOffer: o })} />

        <div className="mt-2">
          <p className="text-sm font-medium">Default gas rate in 2026 ($/GJ)</p>
          <div className="mt-3 flex h-28 items-end gap-1.5" aria-hidden="true">
            {area.monthly2026.map((r, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t-md bg-sky-500/80" style={{ height: `${(r / max) * 96}px` }} title={`$${r}`} />
                <span className="text-[10px] text-ink-soft">{months[i]}</span>
              </div>
            ))}
          </div>
          <p className="sr-only">
            Monthly default rates for 2026: {area.monthly2026.map((r) => `$${r}`).join(", ")}.
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            Ranged from ${Math.min(...area.monthly2026).toFixed(2)} to ${max.toFixed(2)} per GJ this year.
          </p>
        </div>
      </Card>

      <Comparison
        rows={rows}
        verdict={verdict(yours, best, "gas")}
        footnote={
          <>
            Gas default rates were low through 2026, so most fixed offers cost more. A fixed price buys protection
            if prices spike in a cold winter. Compare named offers in the{" "}
            <a className="font-semibold text-sky-700 underline" href={UCA_COMPARISON_URL} target="_blank" rel="noopener noreferrer">
              UCA cost comparison tool
            </a>
            .
          </>
        }
      />
    </div>
  );
}

/* ---------------- Shared pieces ---------------- */

type Row = { label: string; sub: string; value: number; high?: number; tone: "you" | "default" | "offer" | "market" };

function verdict(yours: Row | undefined, best: Row, kind: "electricity" | "gas") {
  if (!yours) return null;
  const diff = yours.value - best.value;
  if (best === yours || diff < 12)
    return { good: true, text: `Your ${kind} plan is already the lowest of these options. Nice.` };
  return {
    good: false,
    text: `“${best.label}” could save you about ${money(diff)} a year on the energy charge.`,
  };
}

const toneStyle = {
  you: "bg-sky-700",
  default: "bg-sky-300",
  offer: "bg-rose-500",
  market: "bg-wheat-400",
} as const;

function Comparison({
  rows,
  verdict,
  footnote,
}: {
  rows: Row[];
  verdict: { good: boolean; text: string } | null;
  footnote: React.ReactNode;
}) {
  const max = Math.max(...rows.map((r) => r.high ?? r.value), 1);
  return (
    <section aria-label="Yearly cost comparison" className="rounded-3xl border border-line bg-white p-6 sm:p-8">
      <h2 className="font-display text-xl font-bold">Estimated yearly energy cost</h2>
      {verdict && (
        <p
          aria-live="polite"
          className={`mt-4 rounded-2xl px-4 py-3 font-medium ${
            verdict.good ? "bg-pine-50 text-pine-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          {verdict.text}
        </p>
      )}
      <ul className="mt-6 space-y-5">
        {rows.map((r) => (
          <li key={r.label}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">{r.label}</span>
              <span className="whitespace-nowrap font-semibold tabular-nums">
                {money(r.value)}
                {r.high != null && ` to ${money(r.high)}`}
              </span>
            </div>
            <p className="text-xs text-ink-soft">{r.sub}</p>
            <div className="relative mt-2 h-3 rounded-full bg-snow">
              {r.high != null ? (
                <div
                  className={`absolute h-3 rounded-full ${toneStyle[r.tone]}`}
                  style={{ left: `${(r.value / max) * 100}%`, width: `${((r.high - r.value) / max) * 100}%` }}
                />
              ) : (
                <div className={`h-3 rounded-full ${toneStyle[r.tone]}`} style={{ width: `${(r.value / max) * 100}%` }} />
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm leading-relaxed text-ink-soft">{footnote}</p>
    </section>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5 rounded-3xl border border-line bg-white p-6 sm:p-8">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

const inputCls =
  "mt-1.5 block w-full rounded-xl border border-line bg-white px-4 py-2.5 focus:border-sky-500 focus:outline-none";

function Select({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}

function NumberField({
  label,
  unit,
  value,
  onChange,
  hint,
  placeholder,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="relative">
        <input
          type="number"
          inputMode="decimal"
          step="any"
          min={0}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputCls} pr-20`}
        />
        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-ink-soft">{unit}</span>
      </div>
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}

function PlanFields({
  plan,
  unit,
  onChange,
  defaultNote,
}: {
  plan: PlanInput;
  unit: string;
  onChange: (p: PlanInput) => void;
  defaultNote: string;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium">What plan are you on now?</legend>
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            ["default", "Default rate"],
            ["fixed", "Fixed contract"],
          ] as const
        ).map(([k, l]) => (
          <label
            key={k}
            className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm ${
              plan.kind === k ? "border-sky-600 bg-sky-50 font-semibold text-sky-800" : "border-line"
            }`}
          >
            <input
              type="radio"
              checked={plan.kind === k}
              onChange={() => onChange({ ...plan, kind: k })}
              className="accent-sky-700"
            />
            {l}
          </label>
        ))}
      </div>
      {plan.kind === "default" ? (
        <p className="text-xs text-ink-soft">{defaultNote} Not sure? If you never signed a contract, you&apos;re likely on it.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField label="Your rate" unit={unit} value={plan.rate} onChange={(v) => onChange({ ...plan, rate: v })} />
          <NumberField label="Admin fee" unit="$/month" value={plan.fee} onChange={(v) => onChange({ ...plan, fee: v })} />
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium">Contract end date</span>
            <input
              type="date"
              value={plan.endDate}
              onChange={(e) => onChange({ ...plan, endDate: e.target.value })}
              className={inputCls}
            />
            <span className="mt-1 block text-xs text-ink-soft">We&apos;ll warn you when renewal is near.</span>
          </label>
        </div>
      )}
    </fieldset>
  );
}

function OfferFields({ offer, unit, onChange }: { offer: OfferInput; unit: string; onChange: (o: OfferInput) => void }) {
  return (
    <details className="group rounded-xl border border-dashed border-line px-4 py-3" open={!!offer.rate}>
      <summary className="cursor-pointer text-sm font-semibold text-sky-700">+ Compare an offer you&apos;ve seen</summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <NumberField label="Offer rate" unit={unit} value={offer.rate} onChange={(v) => onChange({ ...offer, rate: v })} />
        <NumberField label="Admin fee" unit="$/month" value={offer.fee} onChange={(v) => onChange({ ...offer, fee: v })} />
      </div>
    </details>
  );
}

function Renewals({ s }: { s: State }) {
  const items = [
    { label: "Electricity", plan: s.electricPlan },
    { label: "Natural gas", plan: s.gasPlan },
  ].filter((i) => i.plan.kind === "fixed" && i.plan.endDate);

  if (!items.length) return null;

  return (
    <div className="space-y-3">
      {items.map(({ label, plan }) => {
        const days = daysUntil(plan.endDate);
        const urgent = days <= 60;
        const href = `data:text/calendar;charset=utf-8,${encodeURIComponent(renewalIcs(label, plan.endDate))}`;
        return (
          <div
            key={label}
            role="status"
            className={`flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between ${
              urgent ? "bg-rose-50 text-rose-700 ring-1 ring-rose-100" : "bg-sky-50 text-sky-800 ring-1 ring-sky-100"
            }`}
          >
            <p className="font-medium">
              {days < 0
                ? `Your ${label.toLowerCase()} contract ended on ${fmtDate(plan.endDate)}. Check what rate you're paying now.`
                : `Your ${label.toLowerCase()} contract ends in ${days} day${days === 1 ? "" : "s"} (${fmtDate(plan.endDate)}).${
                    urgent ? " Time to compare before it renews." : ""
                  }`}
            </p>
            {days > 30 && (
              <a
                href={href}
                download={`${label.toLowerCase().replace(" ", "-")}-renewal.ics`}
                className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50"
              >
                Add reminder to calendar
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}

function UploadTeaser() {
  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-dashed border-sky-200 bg-sky-50/60 p-6 sm:flex-row sm:items-center">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-2xl" aria-hidden="true">
        📄
      </span>
      <div>
        <p className="font-semibold">Coming soon: upload a photo or PDF of your bill</p>
        <p className="text-sm text-ink-soft">
          We&apos;ll read your usage, rate and contract dates for you, so you don&apos;t have to type them in.
        </p>
      </div>
    </div>
  );
}

function Explainer() {
  const items = [
    {
      q: "What's the default rate?",
      a: "If you've never signed a contract, you're on the default rate. For electricity it's called the Rate of Last Resort. It's set for two years at a time, and it drops on January 1, 2027. For natural gas, the default rate changes every month.",
    },
    {
      q: "Which parts of my bill can I actually shop for?",
      a: "Only the energy charge (and the retailer's admin fee). Delivery, transmission, riders and local access fees go to your distribution utility. They're the same whichever retailer you choose.",
    },
    {
      q: "When does a fixed contract make sense?",
      a: "When its rate plus admin fee comes in below the default, or when you value a predictable bill. Check the term, the exit fee and what happens when it ends. Some contracts roll onto a higher rate.",
    },
    {
      q: "What happens when my contract ends?",
      a: "It depends on your contract. Some renew automatically, and others move you to a variable or default rate. Retailers must notify you before it ends. Set a reminder so you have time to compare.",
    },
  ];
  return (
    <section className="rounded-3xl border border-line bg-white p-6 sm:p-8">
      <h2 className="font-display text-xl font-bold">Alberta&apos;s energy market, in plain language</h2>
      <div className="mt-4 divide-y divide-line">
        {items.map((i) => (
          <details key={i.q} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
              {i.q}
              <span aria-hidden="true" className="text-sky-700 transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 leading-relaxed text-ink-soft">{i.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
