"use client";

import { useEffect, useState } from "react";
import { PhotoLog } from "@/components/photo-log";
import { Field, Panel, Segmented, SelectInput, Tabs, TextInput, useLocalState } from "@/components/ui";
import {
  type TenancyType,
  RULES_CHECKED,
  checkRentIncrease,
  depositDeadlines,
  fmt,
  parse,
  tenantEndDate,
  weekdays,
} from "@/lib/tenancy";

type Tab = "increase" | "moving" | "photos" | "letters" | "rights";

const tabs = [
  ["increase", "Rent increase check"],
  ["moving", "Moving out"],
  ["photos", "Photo log"],
  ["letters", "Letters"],
  ["rights", "Know your rights"],
] as const;

export function RentersToolkit() {
  const [tab, setTab] = useState<Tab>("increase");
  return (
    <div className="space-y-6">
      <Tabs label="Renter's Toolkit sections" tabs={tabs} value={tab} onChange={setTab} />
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "increase" && <RentIncrease />}
        {tab === "moving" && <MovingOut />}
        {tab === "photos" && <PhotoLog />}
        {tab === "letters" && <Letters />}
        {tab === "rights" && <Rights />}
      </div>
      <p className="rounded-2xl bg-wheat-50 p-5 text-sm leading-relaxed text-wheat-700 ring-1 ring-wheat-100">
        This is general information about Alberta&apos;s <em>Residential Tenancies Act</em>, not legal advice. Rules
        checked {fmt(parse(RULES_CHECKED))}. For your situation, contact the{" "}
        <a className="font-semibold underline" href="https://www.alberta.ca/residential-tenancy-dispute-resolution-service" target="_blank" rel="noopener noreferrer">
          Residential Tenancy Dispute Resolution Service
        </a>{" "}
        or a legal clinic. Your entries and photos stay on this device.
      </p>
    </div>
  );
}

/* ---------------- Rent increase ---------------- */


const typeOptions = [
  ["monthly", "Month to month"],
  ["weekly", "Week to week"],
  ["other", "Other periodic"],
  ["fixed", "Fixed-term lease"],
] as const;

function RentDayField({ type, value, onChange }: { type: TenancyType; value: number; onChange: (n: number) => void }) {
  if (type === "monthly")
    return (
      <Field label="Rent is due on day" hint="The day of the month your rent is due.">
        <TextInput type="number" min={1} max={31} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      </Field>
    );
  if (type === "weekly")
    return (
      <Field label="Rent is due on">
        <SelectInput
          value={String(value)}
          onChange={(v) => onChange(Number(v))}
          options={weekdays.map((d, i) => [String(i), d] as const)}
        />
      </Field>
    );
  return null;
}

function RentIncrease() {
  const [s, set] = useLocalState("ea.renters.increase", {
    type: "monthly" as TenancyType,
    lastIncreaseOrStart: "",
    served: "",
    effective: "",
    rentDay: 1,
    inWriting: true,
    oldRent: "",
    newRent: "",
  });

  const ready = s.type === "fixed" || (s.lastIncreaseOrStart && s.served && s.effective);
  const result = ready ? checkRentIncrease(s) : null;
  const oldR = Number(s.oldRent);
  const newR = Number(s.newRent);
  const pct = oldR > 0 && newR > 0 ? ((newR - oldR) / oldR) * 100 : null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Is my rent increase allowed?">
        <div className="space-y-5">
          <Segmented label="What kind of tenancy do you have?" value={s.type} onChange={(v) => set({ type: v })} options={typeOptions} />
          {s.type !== "fixed" && (
            <>
              <RentDayField type={s.type} value={s.rentDay} onChange={(n) => set({ rentDay: n })} />
              <Field label="Date of your last rent increase" hint="If rent has never gone up, use the date your tenancy started.">
                <TextInput type="date" value={s.lastIncreaseOrStart} onChange={(e) => set({ lastIncreaseOrStart: e.target.value })} />
              </Field>
              <Field label="Date you received the notice">
                <TextInput type="date" value={s.served} onChange={(e) => set({ served: e.target.value })} />
              </Field>
              <Field label="Date the new rent starts">
                <TextInput type="date" value={s.effective} onChange={(e) => set({ effective: e.target.value })} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Current rent ($)">
                  <TextInput type="number" min={0} value={s.oldRent} onChange={(e) => set({ oldRent: e.target.value })} />
                </Field>
                <Field label="New rent ($)">
                  <TextInput type="number" min={0} value={s.newRent} onChange={(e) => set({ newRent: e.target.value })} />
                </Field>
              </div>
              <label className="flex items-start gap-3 rounded-xl border border-line px-4 py-3">
                <input type="checkbox" checked={s.inWriting} onChange={(e) => set({ inWriting: e.target.checked })} className="mt-1 h-4 w-4 accent-sky-700" />
                <span>The notice is in writing, dated and signed by my landlord</span>
              </label>
            </>
          )}
        </div>
      </Panel>

      <Panel title="Result">
        {!result ? (
          <p className="text-ink-soft">Fill in the dates to check your notice.</p>
        ) : (
          <div aria-live="polite">
            <p
              className={`rounded-2xl px-4 py-3 text-lg font-semibold ${
                result.valid ? "bg-pine-50 text-pine-700" : "bg-rose-50 text-rose-700"
              }`}
            >
              {result.valid ? "✓ This increase looks valid." : "✗ This increase doesn't follow the rules."}
            </p>
            <ul className="mt-5 space-y-3">
              {result.checks.map((c) => (
                <li key={c.text} className="flex gap-3">
                  <span aria-hidden="true" className={`mt-0.5 font-bold ${c.ok ? "text-pine-600" : "text-rose-600"}`}>
                    {c.ok ? "✓" : "✗"}
                  </span>
                  <span>{c.text}</span>
                </li>
              ))}
            </ul>
            {pct != null && (
              <p className="mt-5 rounded-xl bg-snow px-4 py-3 text-sm">
                That&apos;s a <strong>{pct.toFixed(1)}%</strong> increase ({`$${(newR - oldR).toFixed(0)}`} more a month).
                Alberta has no cap on how much rent can go up, only on how often and with how much notice.
              </p>
            )}
            {!result.valid && (
              <p className="mt-5 text-sm text-ink-soft">
                A notice that breaks these rules isn&apos;t valid, so you can keep paying your current rent. Use the
                “Invalid rent increase” letter to tell your landlord.
              </p>
            )}
          </div>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- Moving out ---------------- */

function MovingOut() {
  const [s, set] = useLocalState("ea.renters.moving", {
    type: "monthly" as "monthly" | "weekly" | "fixed",
    served: "",
    rentDay: 1,
    moveOut: "",
    deposit: "",
  });

  const end = s.type !== "fixed" && s.served ? tenantEndDate(s.type, s.served, s.rentDay) : null;
  const dl = s.moveOut ? depositDeadlines(s.moveOut) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="When can I move out?">
        <div className="space-y-5">
          <Segmented
            label="Your tenancy"
            value={s.type}
            onChange={(v) => set({ type: v })}
            options={[
              ["monthly", "Month to month"],
              ["weekly", "Week to week"],
              ["fixed", "Fixed-term lease"],
            ]}
          />
          {s.type === "fixed" ? (
            <p className="rounded-xl bg-snow px-4 py-3">
              A fixed-term lease ends on the date in your agreement. You don&apos;t need to give notice, but it&apos;s
              good practice to confirm in writing. Leaving early can make you responsible for rent until the unit is
              re-rented.
            </p>
          ) : (
            <>
              <RentDayField type={s.type} value={s.rentDay} onChange={(n) => set({ rentDay: n })} />
              <Field label="Date you'll give written notice">
                <TextInput type="date" value={s.served} onChange={(e) => set({ served: e.target.value })} />
              </Field>
              {end && (
                <p aria-live="polite" className="rounded-2xl bg-sky-50 px-4 py-3 text-sky-800">
                  Your tenancy can end on <strong>{fmt(end)}</strong>.{" "}
                  {s.type === "monthly"
                    ? "Give notice on or before the day rent is due to end the tenancy at the end of that month. Notice given later rolls to the next full month."
                    : "You need to give one full tenancy week of notice."}
                </p>
              )}
            </>
          )}
        </div>
      </Panel>

      <Panel title="Getting your deposit back">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Move-out date">
              <TextInput type="date" value={s.moveOut} onChange={(e) => set({ moveOut: e.target.value })} />
            </Field>
            <Field label="Deposit paid ($)">
              <TextInput type="number" min={0} value={s.deposit} onChange={(e) => set({ deposit: e.target.value })} />
            </Field>
          </div>
          {dl && (
            <ul aria-live="polite" className="space-y-3">
              <li className="rounded-xl bg-snow px-4 py-3">
                <strong>By {fmt(dl.full)}</strong>: your landlord must return the full deposit, or the balance with an
                itemized list of deductions, or send an estimate of deductions.
              </li>
              <li className="rounded-xl bg-snow px-4 py-3">
                <strong>By {fmt(dl.final)}</strong>: if they sent an estimate, the final statement and any money owed are
                due.
              </li>
            </ul>
          )}
          <ul className="space-y-2 text-sm text-ink-soft">
            <li>• Give your landlord your forwarding address in writing.</li>
            <li>• Deposit interest is 0% for 2026 and 2027.</li>
            <li>
              • No move-in and move-out inspection reports? Then your landlord can&apos;t take damage or cleaning costs
              from your deposit.
            </li>
            <li>• Keep your records for 3 years.</li>
          </ul>
        </div>
      </Panel>
    </div>
  );
}

/* ---------------- Letters ---------------- */

type LetterId = "repair" | "end" | "deposit" | "increase";

const letterOptions = [
  ["repair", "Request repairs"],
  ["end", "Notice to end tenancy"],
  ["deposit", "Return my deposit"],
  ["increase", "Invalid rent increase"],
] as const;

function Letters() {
  const [s, set] = useLocalState("ea.renters.letters", {
    letter: "repair" as LetterId,
    tenant: "",
    landlord: "",
    address: "",
    detail: "",
    endDate: "",
    forwarding: "",
  });
  const [copied, setCopied] = useState(false);
  const [date, setDate] = useState("[Date]");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- today's date is only known on the client
    setDate(fmt(new Date()));
  }, []);
  const sign = `\n\nSincerely,\n\n${s.tenant || "[Your name]"}\n${s.address || "[Rental address]"}`;
  const head = `${date}\n\nTo: ${s.landlord || "[Landlord name]"}\nRe: ${s.address || "[Rental address]"}\n\n`;

  const body: Record<LetterId, string> = {
    repair: `${head}Dear ${s.landlord || "[Landlord name]"},\n\nI am writing to ask for the following repair at the rental premises:\n\n${s.detail || "[Describe the problem, where it is, and when it started]"}\n\nUnder Alberta's Residential Tenancies Act, landlords must keep the premises reasonably safe and in good repair throughout the tenancy. Please let me know by [date, e.g. 7 days from today] when the repair will be done. If you need to enter, please give 24 hours' written notice as the Act requires.${sign}`,
    end: `${head}Dear ${s.landlord || "[Landlord name]"},\n\nThis is my written notice to end my periodic tenancy at the address above. My tenancy will end on ${
      s.endDate ? fmt(parse(s.endDate)) : "[end date]"
    }, and I will give up possession by that date.\n\nPlease contact me to arrange a move-out inspection. My forwarding address for the return of my security deposit is:\n\n${
      s.forwarding || "[Forwarding address]"
    }${sign}`,
    deposit: `${head}Dear ${s.landlord || "[Landlord name]"},\n\nI moved out of the address above on ${
      s.endDate ? fmt(parse(s.endDate)) : "[move-out date]"
    }. Under Alberta's Residential Tenancies Act, the security deposit must be returned within 10 days of the tenant giving up possession, or with an itemized statement of deductions (or an estimate, followed by a final statement within 30 days).\n\nPlease send my deposit to:\n\n${
      s.forwarding || "[Forwarding address]"
    }\n\nIf I don't hear from you, I may apply to the Residential Tenancy Dispute Resolution Service.${sign}`,
    increase: `${head}Dear ${s.landlord || "[Landlord name]"},\n\nI received your notice of a rent increase. I believe it isn't valid under Alberta's Residential Tenancies Act because:\n\n${
      s.detail || "[e.g. it's less than 365 days since my last increase / it doesn't give 3 full tenancy months' notice / it isn't in writing and signed / I'm in a fixed-term lease]"
    }\n\nI will continue to pay my current rent. If you'd like to raise the rent, please serve a new written notice that meets the Act's requirements.${sign}`,
  };

  const text = body[s.letter];
  const needsDetail = s.letter === "repair" || s.letter === "increase";
  const needsDate = s.letter === "end" || s.letter === "deposit";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
      <Panel title="Fill in your details">
        <div className="space-y-4">
          <Field label="Letter">
            <SelectInput value={s.letter} onChange={(v) => set({ letter: v as LetterId })} options={letterOptions} />
          </Field>
          <Field label="Your name">
            <TextInput value={s.tenant} onChange={(e) => set({ tenant: e.target.value })} autoComplete="name" />
          </Field>
          <Field label="Landlord or property manager">
            <TextInput value={s.landlord} onChange={(e) => set({ landlord: e.target.value })} />
          </Field>
          <Field label="Rental address">
            <TextInput value={s.address} onChange={(e) => set({ address: e.target.value })} />
          </Field>
          {needsDate && (
            <Field label={s.letter === "end" ? "Tenancy end date" : "Move-out date"} hint={s.letter === "end" ? "Use the “Moving out” tab to find the right date." : undefined}>
              <TextInput type="date" value={s.endDate} onChange={(e) => set({ endDate: e.target.value })} />
            </Field>
          )}
          {needsDate && (
            <Field label="Forwarding address">
              <TextInput value={s.forwarding} onChange={(e) => set({ forwarding: e.target.value })} />
            </Field>
          )}
          {needsDetail && (
            <Field label={s.letter === "repair" ? "What needs fixing?" : "Why isn't it valid?"}>
              <textarea
                rows={4}
                value={s.detail}
                onChange={(e) => set({ detail: e.target.value })}
                className="mt-1.5 block w-full rounded-xl border border-line px-4 py-2.5 focus:border-sky-500 focus:outline-none"
              />
            </Field>
          )}
        </div>
      </Panel>

      <Panel title="Your letter">
        <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap rounded-2xl bg-snow p-5 font-sans text-[15px] leading-relaxed">
          {text}
        </pre>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="rounded-full bg-sky-700 px-5 py-2.5 font-semibold text-white hover:bg-sky-800"
          >
            {copied ? "Copied ✓" : "Copy letter"}
          </button>
          <a
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(text)}`}
            download={`${s.letter}-letter.txt`}
            className="rounded-full px-5 py-2.5 font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50"
          >
            Download
          </a>
        </div>
        <p className="mt-4 text-sm text-ink-soft">
          Sign it, keep a copy, and deliver it in a way you can prove: in person with a witness, by registered mail, or
          by email if your lease allows it.
        </p>
      </Panel>
    </div>
  );
}

/* ---------------- Rights ---------------- */

const rights = [
  {
    q: "How often can rent go up, and by how much?",
    a: "Once every 365 days at most, and never during a fixed-term lease. There's no limit on the amount. You need written notice: 3 full tenancy months for month-to-month, 12 full weeks for week-to-week, or 90 days for other periodic tenancies.",
  },
  {
    q: "How big can my security deposit be?",
    a: "No more than one month's rent, and it can't be raised later, even if rent goes up. Your landlord must put it in a trust account within 2 banking days. You can ask for a receipt.",
  },
  {
    q: "When can my landlord come in?",
    a: "Any time you agree to it. Otherwise they need to give at least 24 hours' written notice, enter between 8 a.m. and 8 p.m., not on a holiday, and only for reasons like repairs, inspections, pest control or showings. Emergencies are the exception.",
  },
  {
    q: "Are inspection reports really required?",
    a: "Yes. Landlords and tenants must do a move-in and a move-out inspection report. If the landlord skips them, they can't deduct damage or cleaning costs from your deposit.",
  },
  {
    q: "My landlord won't fix something. Can I stop paying rent?",
    a: "No. Withholding rent can get you evicted. Put your request in writing. If nothing happens, apply to the RTDRS or court for a rent reduction, repair costs, damages or to end the tenancy.",
  },
  {
    q: "How much notice does my landlord need to end my tenancy?",
    a: "For month-to-month, 3 full tenancy months, and only for reasons the Act allows: the landlord, a buyer or a relative is moving in, the unit is being sold, demolished or converted to non-residential use. Major renovations or condo conversions need a full year. A serious breach can lead to a 14-day notice.",
  },
  {
    q: "Where can I get help?",
    a: "The Residential Tenancy Dispute Resolution Service (RTDRS) handles most disputes faster and cheaper than court. The filing fee is $75 for claims of $7,500 or less and $150 above that, and it can be waived if you have a low income.",
  },
];

function Rights() {
  return (
    <Panel title="Alberta tenancy rules, minus the legalese">
      <div className="divide-y divide-line">
        {rights.map((r) => (
          <details key={r.q} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {r.q}
              <span aria-hidden="true" className="text-sky-700 transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 leading-relaxed text-ink-soft">{r.a}</p>
          </details>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        {[
          ["During a tenancy", "https://www.alberta.ca/during-a-tenancy"],
          ["Ending a tenancy", "https://www.alberta.ca/ending-a-tenancy"],
          ["Starting a tenancy", "https://www.alberta.ca/starting-a-tenancy"],
          ["Apply to RTDRS", "https://www.alberta.ca/residential-tenancy-dispute-resolution-service"],
        ].map(([l, u]) => (
          <a key={u} href={u} target="_blank" rel="noopener noreferrer" className="rounded-full px-4 py-2 font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50">
            {l} ↗
          </a>
        ))}
      </div>
    </Panel>
  );
}
