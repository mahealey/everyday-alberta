"use client";

import { useEffect, useState } from "react";
import { Field, Panel, SelectInput, Tabs, TextInput, useLocalState } from "@/components/ui";

type Tab = "policies" | "auto" | "home" | "hail" | "shop";

const tabs = [
  ["policies", "My renewals"],
  ["auto", "Auto insurance"],
  ["home", "Home and tenant"],
  ["hail", "Hail prep"],
  ["shop", "Shopping checklist"],
] as const;

export function InsuranceShopper() {
  const [tab, setTab] = useState<Tab>("policies");
  return (
    <div className="space-y-6">
      <Tabs label="Insurance Shopper sections" tabs={tabs} value={tab} onChange={setTab} />
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "policies" && <Policies />}
        {tab === "auto" && <Guide items={autoGuide} title="Auto insurance in plain language" />}
        {tab === "home" && <Guide items={homeGuide} title="Home, condo and tenant insurance" />}
        {tab === "hail" && <Hail />}
        {tab === "shop" && <Shop />}
      </div>
      <p className="rounded-2xl bg-wheat-50 p-5 text-sm leading-relaxed text-wheat-700 ring-1 ring-wheat-100">
        General information, not insurance advice. Your policy wording is what counts, so ask your insurer or broker
        about your coverage. Information checked December 16, 2026 against alberta.ca and the Insurance Bureau of
        Canada. Your policy list stays in this browser.
      </p>
    </div>
  );
}

/* ---------------- Policies / renewals ---------------- */

type Policy = { id: string; kind: string; insurer: string; premium: string; deductible: string; renewal: string };

const kinds = [
  ["auto", "🚗 Auto"],
  ["home", "🏠 Home"],
  ["condo", "🏢 Condo"],
  ["tenant", "🔑 Tenant"],
  ["other", "📄 Other"],
] as const;

const kindLabel = (k: string) => kinds.find(([v]) => v === k)?.[1] ?? k;

function daysUntil(isoDate: string) {
  const end = new Date(`${isoDate}T00:00:00`);
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

function ics(p: Policy) {
  const end = new Date(`${p.renewal}T09:00:00`);
  const remind = new Date(end.getTime() - 45 * 86_400_000);
  const d = (x: Date) => x.toISOString().slice(0, 10).replaceAll("-", "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Everyday Alberta//Insurance Shopper//EN",
    "BEGIN:VEVENT",
    `UID:${p.id}@everyday-alberta`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${d(remind)}`,
    `DTEND;VALUE=DATE:${d(new Date(remind.getTime() + 86_400_000))}`,
    `SUMMARY:Shop around: ${kindLabel(p.kind).replace(/^\S+ /, "")} insurance renews in 45 days`,
    `DESCRIPTION:Your policy${p.insurer ? ` with ${p.insurer}` : ""} renews on ${p.renewal}. Get 2 or 3 quotes for the same coverage.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

const blank = { kind: "auto", insurer: "", premium: "", deductible: "", renewal: "" };

function Policies() {
  const [s, set] = useLocalState("ea.insurance", { policies: [] as Policy[] });
  const [draft, setDraft] = useState(blank);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- dates depend on the client's clock
    setReady(true);
  }, []);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.renewal) return;
    set({ policies: [...s.policies, { ...draft, id: crypto.randomUUID() }] });
    setDraft(blank);
  };

  const sorted = [...s.policies].sort((a, b) => a.renewal.localeCompare(b.renewal));
  const yearly = s.policies.reduce((t, p) => t + (Number(p.premium) || 0), 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
      <Panel title="Add a policy">
        <form onSubmit={add} className="space-y-4">
          <Field label="Type">
            <SelectInput value={draft.kind} onChange={(v) => setDraft({ ...draft, kind: v })} options={kinds} />
          </Field>
          <Field label="Insurer (optional)">
            <TextInput value={draft.insurer} onChange={(e) => setDraft({ ...draft, insurer: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Yearly premium ($)">
              <TextInput type="number" min={0} value={draft.premium} onChange={(e) => setDraft({ ...draft, premium: e.target.value })} />
            </Field>
            <Field label="Deductible ($)">
              <TextInput type="number" min={0} value={draft.deductible} onChange={(e) => setDraft({ ...draft, deductible: e.target.value })} />
            </Field>
          </div>
          <Field label="Renewal date" hint="It's on your policy documents or renewal notice.">
            <TextInput type="date" required value={draft.renewal} onChange={(e) => setDraft({ ...draft, renewal: e.target.value })} />
          </Field>
          <button type="submit" className="rounded-full bg-sky-700 px-6 py-3 font-semibold text-white hover:bg-sky-800">
            Add policy
          </button>
        </form>
      </Panel>

      <Panel title="Your renewals">
        {sorted.length === 0 ? (
          <p className="text-ink-soft">
            Add your policies to see when each one renews. We&apos;ll flag any renewing in the next 45 days, which is a
            good time to get quotes.
          </p>
        ) : (
          <>
            <ul className="space-y-3">
              {sorted.map((p) => {
                const days = ready ? daysUntil(p.renewal) : null;
                const soon = days != null && days <= 45 && days >= 0;
                return (
                  <li key={p.id} className={`rounded-2xl border p-4 ${soon ? "border-rose-200 bg-rose-50" : "border-line"}`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          {kindLabel(p.kind)}
                          {p.insurer && <span className="font-normal text-ink-soft"> · {p.insurer}</span>}
                        </p>
                        <p className="text-sm text-ink-soft">
                          Renews {new Date(`${p.renewal}T12:00:00`).toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric" })}
                          {p.premium && ` · $${Number(p.premium).toLocaleString("en-CA")}/yr`}
                          {p.deductible && ` · $${Number(p.deductible).toLocaleString("en-CA")} deductible`}
                        </p>
                      </div>
                      {days != null && (
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${soon ? "bg-rose-600 text-white" : days < 0 ? "bg-snow text-ink-soft ring-1 ring-line" : "bg-sky-50 text-sky-700"}`}>
                          {days < 0 ? "Renewed" : days === 0 ? "Today" : `${days} days`}
                        </span>
                      )}
                    </div>
                    {soon && <p className="mt-2 text-sm font-medium text-rose-700">Time to shop around. Get 2 or 3 quotes for the same coverage before it renews.</p>}
                    <div className="mt-3 flex flex-wrap gap-4 text-sm">
                      {days != null && days > 45 && (
                        <a href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics(p))}`} download={`${p.kind}-insurance-renewal.ics`} className="font-semibold text-sky-700 hover:underline">
                          Add reminder 45 days before
                        </a>
                      )}
                      <button onClick={() => set({ policies: s.policies.filter((x) => x.id !== p.id) })} className="font-semibold text-rose-600 hover:underline">
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {yearly > 0 && (
              <p className="mt-5 rounded-xl bg-snow px-4 py-3 text-sm">
                You pay about <strong>${yearly.toLocaleString("en-CA")}</strong> a year in total. Even a 10% saving is
                about ${Math.round(yearly * 0.1).toLocaleString("en-CA")}.
              </p>
            )}
          </>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- Guides ---------------- */

type Item = { q: string; a: string };

const autoGuide: Item[] = [
  {
    q: "What's changing on January 1, 2027?",
    a: "Alberta is moving to a Care-First system for accidents on or after January 1, 2027. If you're hurt, you get benefits no matter who caused the crash: treatment, income replacement, help with daily activities and more. You choose your own health provider, and disputes go to a new Care-First Tribunal instead of court.",
  },
  {
    q: "Is there a cap on rate increases?",
    a: "For 2026, increases for drivers who qualify as good drivers are capped at 7.5%. If your renewal goes up more than that and you have a clean record, ask your insurer why.",
  },
  {
    q: "What do the main parts of my policy cover?",
    a: "Third-party liability (required) pays if you injure someone or damage their property. Accident benefits (required) cover your own injuries. Collision pays for damage to your car in a crash. Comprehensive covers almost everything else, including hail, theft, fire, vandalism and a cracked windshield.",
  },
  {
    q: "Am I covered for hail damage?",
    a: "Only if you have comprehensive (or all perils) coverage. Liability-only policies don't cover damage to your own vehicle. With Alberta's hail record, comprehensive is worth checking, especially in Calgary.",
  },
  {
    q: "What's a deductible, and should I raise mine?",
    a: "It's the amount you pay before insurance pays a claim. A higher deductible lowers your premium, but only raise it to an amount you could pay tomorrow without stress.",
  },
];

const homeGuide: Item[] = [
  {
    q: "Is flooding covered?",
    a: "Usually not by a standard policy. Overland flooding (water flowing in from outside, like a river or heavy rain) is a separate add-on. Ask your insurer if it's available for your address and what it costs.",
  },
  {
    q: "What about sewer backup?",
    a: "Sewer backup coverage is widely available in Alberta and the province expects homeowners to have it. It's often an add-on, so check your policy. Ask whether a backwater valve or sump pump earns a discount.",
  },
  {
    q: "Is hail and wind damage covered?",
    a: "Generally yes, but limits and deductibles vary, and some policies have separate wind or hail deductibles. Installing impact-resistant roofing can lower premiums significantly in high-risk areas.",
  },
  {
    q: "I rent. Do I need insurance?",
    a: "Your landlord's insurance doesn't cover your belongings or your liability. Tenant insurance is usually inexpensive and covers your stuff, liability if you damage the building, and often hotel costs if you're evacuated. Many landlords require it.",
  },
  {
    q: "I own a condo. What do I need?",
    a: "The condo corporation insures the building. You need a unit owner's policy for your belongings, improvements you've made, liability, and loss assessment, which helps if the corporation charges owners for a big claim or deductible.",
  },
  {
    q: "What if I'm evacuated for a wildfire?",
    a: "Most home and tenant policies help with evacuation costs. Keep receipts for hotels, meals and travel, and call your insurer as soon as you can.",
  },
];

function Guide({ items, title }: { items: Item[]; title: string }) {
  return (
    <Panel title={title}>
      <div className="divide-y divide-line">
        {items.map((i) => (
          <details key={i.q} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {i.q}
              <span aria-hidden="true" className="text-sky-700 transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 leading-relaxed text-ink-soft">{i.a}</p>
          </details>
        ))}
      </div>
    </Panel>
  );
}

/* ---------------- Hail ---------------- */

const hailChecklist = {
  "Before the season": [
    "Check that your auto policy includes comprehensive coverage.",
    "Review your home policy's hail and wind deductibles.",
    "Clear eavestroughs and downspouts so water can drain.",
    "Take dated photos of your roof, siding and car for your records.",
    "Re-roofing? Ask about Class 4 impact-resistant shingles and a waterproof underlayment.",
  ],
  "When storms are forecast": [
    "Park in a garage or covered parkade.",
    "Bring in or tie down patio furniture, barbecues and planters.",
    "Close blinds and curtains to protect against broken glass.",
    "Turn on weather alerts on your phone.",
  ],
  "After a hailstorm": [
    "Photograph all damage before cleaning up.",
    "Make temporary repairs to prevent more damage, like tarping a roof, and keep receipts.",
    "Call your insurer early, as claims pile up after big storms.",
    "Be wary of door-to-door contractors. Check reviews and get written quotes.",
  ],
};

function Hail() {
  const [done, set] = useLocalState("ea.insurance.hail", {} as Record<string, boolean>);
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-sky-800 to-sky-600 p-6 text-white sm:p-8">
        <p className="text-sm font-medium text-sky-100">Calgary is in “hail alley”</p>
        <p className="mt-2 max-w-2xl text-lg leading-relaxed">
          Alberta has had a major hailstorm every year for a decade, causing about $8 billion in damage. The August 2024
          Calgary storm alone led to over 130,000 claims and more than $3 billion in insured damage.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {Object.entries(hailChecklist).map(([stage, items]) => (
          <Panel key={stage} title={stage}>
            <ul className="space-y-2">
              {items.map((t) => (
                <li key={t}>
                  <label className="flex cursor-pointer items-start gap-3">
                    <input type="checkbox" checked={!!done[t]} onChange={(e) => set({ [t]: e.target.checked })} className="mt-1 h-4 w-4 shrink-0 accent-sky-700" />
                    <span className={done[t] ? "text-ink-soft line-through" : ""}>{t}</span>
                  </label>
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Shop ---------------- */

const questions = [
  "Get 2 or 3 quotes for exactly the same coverage and deductibles, so you're comparing like with like.",
  "Ask about bundling home and auto, and multi-vehicle discounts.",
  "Ask what discounts apply to you, such as a clean driving record, winter tires, alarms, or a newer roof.",
  "Check how the insurer handles claims: hours, online claims and reviews.",
  "For auto: confirm comprehensive coverage includes hail.",
  "For home: confirm sewer backup and ask about overland flood.",
  "Before you switch, line up the new policy's start date with the old one's end so there's no gap.",
  "Ask your current insurer to match a better quote. Sometimes they will.",
];

function Shop() {
  return (
    <Panel title="How to shop around in 20 minutes">
      <ol className="space-y-3">
        {questions.map((q, i) => (
          <li key={q} className="flex gap-4">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sky-100 text-sm font-bold text-sky-700">{i + 1}</span>
            <span className="pt-0.5">{q}</span>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-ink-soft">
        A broker can get quotes from several insurers at once. Direct insurers quote online. Either way, it&apos;s free to
        ask.
      </p>
    </Panel>
  );
}
