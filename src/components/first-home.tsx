"use client";

import { Field, Panel, Segmented, SelectInput, TextInput, useLocalState } from "@/components/ui";
import { DATA_CHECKED, monthlyCosts, places, rates } from "@/lib/home-costs";

type HomeType = "all" | "detached" | "condo";
type Slot = { place: string; type: HomeType; price: string; condoFee: string; commuteKm: string };

const initial = {
  savings: "40000",
  ratePct: String(rates.insured5yr),
  years: "30" as "25" | "30",
  utilities: "350",
  insurance: "120",
  costPerKm: "0.30",
  slots: [
    { place: "calgary", type: "all", price: "", condoFee: "0", commuteKm: "15" },
    { place: "edmonton", type: "all", price: "", condoFee: "0", commuteKm: "15" },
    { place: "red-deer", type: "all", price: "", condoFee: "0", commuteKm: "5" },
  ] as Slot[],
};

const money = (n: number) => n.toLocaleString("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });
const n = (s: string) => (s.trim() === "" || Number.isNaN(Number(s)) ? 0 : Number(s));

const parts = [
  ["mortgage", "Mortgage", "bg-sky-700"],
  ["tax", "Property tax", "bg-rose-500"],
  ["condo", "Condo fees", "bg-rose-200"],
  ["utilities", "Utilities", "bg-wheat-400"],
  ["insurance", "Home insurance", "bg-sky-300"],
  ["commute", "Commute", "bg-pine-600"],
] as const;

function refPrice(slot: Slot) {
  const p = places.find((x) => x.id === slot.place)?.prices;
  return p?.[slot.type];
}

export function FirstHomeCalculator() {
  const [s, set] = useLocalState("ea.first-home", initial);

  const setSlot = (i: number, patch: Partial<Slot>) =>
    set({ slots: s.slots.map((sl, j) => (j === i ? { ...sl, ...patch } : sl)) });

  const results = s.slots.map((slot) => {
    const place = places.find((p) => p.id === slot.place)!;
    const price = n(slot.price) || refPrice(slot) || 0;
    const c = monthlyCosts({
      price,
      down: n(s.savings),
      ratePct: n(s.ratePct),
      years: Number(s.years),
      taxRatePct: place.taxRate,
      condoFee: n(slot.condoFee),
      utilities: n(s.utilities),
      insurance: n(s.insurance),
      commuteKm: n(slot.commuteKm),
      costPerKm: n(s.costPerKm),
    });
    return { slot, place, price, c };
  });

  const max = Math.max(...results.map((r) => r.c.total), 1);
  const valid = results.filter((r) => r.price > 0 && r.c.downPct * r.price / 100 >= r.c.minDown);
  const cheapest = valid.length ? valid.reduce((a, b) => (b.c.total < a.c.total ? b : a)) : null;

  return (
    <div className="space-y-6">
      <Panel title="Your money">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Down payment you have ($)" hint="Savings, FHSA and RRSP Home Buyers' Plan combined.">
            <TextInput type="number" min={0} value={s.savings} onChange={(e) => set({ savings: e.target.value })} />
          </Field>
          <Field label="Mortgage rate (%)" hint={`Lowest 5-year fixed: ${rates.insured5yr}% insured, ${rates.uninsured5yr}% with 20% down (${rates.asOf}).`}>
            <TextInput type="number" step="0.01" min={0} value={s.ratePct} onChange={(e) => set({ ratePct: e.target.value })} />
          </Field>
          <Segmented
            label="Amortization"
            value={s.years}
            onChange={(v) => set({ years: v })}
            options={[
              ["25", "25 years"],
              ["30", "30 years"],
            ]}
          />
          <Field label="Utilities ($/month)" hint="Power, gas, water and waste. Your own estimate.">
            <TextInput type="number" min={0} value={s.utilities} onChange={(e) => set({ utilities: e.target.value })} />
          </Field>
          <Field label="Home insurance ($/month)" hint="Your own estimate. Get quotes for each address.">
            <TextInput type="number" min={0} value={s.insurance} onChange={(e) => set({ insurance: e.target.value })} />
          </Field>
          <Field label="Driving cost ($ per km)" hint="Fuel, wear and maintenance.">
            <TextInput type="number" step="0.01" min={0} value={s.costPerKm} onChange={(e) => set({ costPerKm: e.target.value })} />
          </Field>
        </div>
        <p className="mt-4 text-xs text-ink-soft">
          First-time buyers with less than 20% down can choose 30 years. Otherwise insured mortgages are capped at 25.
        </p>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-3">
        {results.map(({ slot, place, price, c }, i) => {
          const ref = refPrice(slot);
          const short = n(s.savings) < c.minDown;
          return (
            <Panel key={i}>
              <div className="space-y-4">
                <Field label={`Place ${i + 1}`}>
                  <SelectInput
                    value={slot.place}
                    onChange={(v) => setSlot(i, { place: v, price: "" })}
                    options={places.map((p) => [p.id, p.name] as const)}
                  />
                </Field>
                <Segmented
                  label="Home type"
                  value={slot.type}
                  onChange={(v) => setSlot(i, { type: v, price: "" })}
                  options={[
                    ["all", "Any"],
                    ["detached", "House"],
                    ["condo", "Condo"],
                  ]}
                />
                <Field
                  label="Home price ($)"
                  hint={ref ? `Typical: ${money(ref)} (${place.prices!.asOf}). Change it to a home you're looking at.` : "Enter the price of a home you're looking at."}
                >
                  <TextInput type="number" min={0} placeholder={ref ? String(ref) : "e.g. 400000"} value={slot.price} onChange={(e) => setSlot(i, { price: e.target.value })} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Condo fee ($/mo)" hint="0 for a house.">
                    <TextInput type="number" min={0} value={slot.condoFee} onChange={(e) => setSlot(i, { condoFee: e.target.value })} />
                  </Field>
                  <Field label="Commute (km)" hint="One way, to work.">
                    <TextInput type="number" min={0} value={slot.commuteKm} onChange={(e) => setSlot(i, { commuteKm: e.target.value })} />
                  </Field>
                </div>
                <p className="text-xs text-ink-soft">Property tax rate: {place.taxRate}% of assessed value (2026).</p>
              </div>

              <div className="mt-6 border-t border-line pt-6" aria-live="polite">
                {price <= 0 ? (
                  <p className="text-ink-soft">Enter a home price to see the monthly cost.</p>
                ) : short ? (
                  <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    You need at least <strong>{money(c.minDown)}</strong> down for a {money(price)} home.
                  </p>
                ) : (
                  <>
                    <p className="text-sm text-ink-soft">True monthly cost</p>
                    <p className="font-display text-4xl font-bold text-ink">
                      {money(c.total)}
                      {cheapest && cheapest.slot === slot && results.filter((r) => r.price > 0).length > 1 && (
                        <span className="ml-2 align-middle rounded-full bg-pine-50 px-2.5 py-1 font-sans text-xs font-semibold text-pine-700">
                          Lowest
                        </span>
                      )}
                    </p>
                    <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-snow" style={{ width: `${(c.total / max) * 100}%` }} aria-hidden="true">
                      {parts.map(([k, , color]) => (
                        <div key={k} className={color} style={{ width: `${(c[k] / c.total) * 100}%` }} />
                      ))}
                    </div>
                    <dl className="mt-4 space-y-1.5 text-sm">
                      {parts.map(([k, label, color]) =>
                        c[k] > 0 ? (
                          <div key={k} className="flex items-center justify-between gap-2">
                            <dt className="flex items-center gap-2">
                              <span className={`h-2.5 w-2.5 rounded-full ${color}`} aria-hidden="true" />
                              {label}
                            </dt>
                            <dd className="tabular-nums">{money(c[k])}</dd>
                          </div>
                        ) : null,
                      )}
                    </dl>
                    <div className="mt-4 space-y-1 rounded-xl bg-snow px-4 py-3 text-xs text-ink-soft">
                      <p>
                        Down payment {c.downPct.toFixed(1)}% · mortgage {money(c.loan)}
                        {c.premium > 0 && ` (includes ${money(c.premium)} default insurance)`}
                      </p>
                      <p>
                        Household income to qualify: about <strong className="text-ink">{money(c.incomeNeeded)}</strong> a year
                      </p>
                    </div>
                  </>
                )}
              </div>
            </Panel>
          );
        })}
      </div>

      <Panel title="Good to know">
        <ul className="grid gap-4 text-sm leading-relaxed text-ink-soft md:grid-cols-2">
          <li>
            <strong className="text-ink">No land transfer tax.</strong> Alberta charges only small land title and
            mortgage registration fees, so closing costs are lower than in most provinces. Budget about 1.5% of the price
            for legal fees, inspection and moving.
          </li>
          <li>
            <strong className="text-ink">Minimum down payment.</strong> 5% of the first $500,000 and 10% of the part
            above it. Homes of $1.5 million or more need 20% down.
          </li>
          <li>
            <strong className="text-ink">Default insurance.</strong> With less than 20% down, a premium of 2.8% to 4% of
            the loan is added to your mortgage.
          </li>
          <li>
            <strong className="text-ink">Stress test.</strong> Lenders check you could afford the payment at your rate
            plus 2%, or 5.25%, whichever is higher. The income figure above uses that test.
          </li>
          <li>
            <strong className="text-ink">Save tax-free.</strong> A First Home Savings Account lets you save $8,000 a
            year (up to $40,000), and the Home Buyers&apos; Plan lets you use up to $60,000 from your RRSP.
          </li>
          <li>
            <strong className="text-ink">Property tax is on assessed value,</strong> which can differ from the price you
            pay. The rates here are 2026 residential rates. Check the city&apos;s assessment for a specific address.
          </li>
        </ul>
        <p className="mt-6 text-xs text-ink-soft">
          Estimates only, not financial advice. Data checked{" "}
          {new Date(`${DATA_CHECKED}T12:00:00`).toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric" })}. Your inputs stay in this browser.
        </p>
      </Panel>
    </div>
  );
}
