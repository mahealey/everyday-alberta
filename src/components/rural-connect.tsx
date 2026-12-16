"use client";

import { useState } from "react";
import { Field, Panel, Segmented, SelectInput, Tabs, TextInput, useLocalState } from "@/components/ui";
import { LAST_CHECKED, driveCost, operatorsFor, rankTechs, speedNeeded, towns, type Use, type Where } from "@/lib/rural";

type Tab = "internet" | "travel" | "services" | "board";

const money = (n: number) => n.toLocaleString("en-CA", { style: "currency", currency: "CAD" });
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export function RuralConnect() {
  const [tab, setTab] = useState<Tab>("internet");
  return (
    <div className="space-y-6">
      <Tabs
        label="Rural Connect sections"
        tabs={[
          ["internet", "Internet options"],
          ["travel", "Getting to the city"],
          ["services", "Services near you"],
          ["board", "Rides and swap board"],
        ]}
        value={tab}
        onChange={setTab}
      />
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "internet" && <Internet />}
        {tab === "travel" && <Travel />}
        {tab === "services" && <Services />}
        {tab === "board" && <Board />}
      </div>
      <p className="text-xs text-ink-soft">Information checked {LAST_CHECKED}. Providers and schedules change, so confirm with them before you sign up or travel.</p>
    </div>
  );
}

/* ---------------- Internet ---------------- */

const useLabels: [Use, string][] = [
  ["basic", "Email, browsing and banking"],
  ["streaming", "Streaming TV and movies"],
  ["work", "Working from home or video calls"],
  ["gaming", "Online gaming"],
];

function Internet() {
  const [s, set] = useLocalState<{ where: Where; people: string; uses: Use[] }>("ea.rural.net", { where: "acreage", people: "3", uses: ["basic", "streaming"] });
  const people = Math.max(1, Math.min(12, Number(s.people) || 1));
  const need = speedNeeded(people, s.uses);
  const ranked = rankTechs(s.where, need, s.uses);
  const toggle = (u: Use) => set({ uses: s.uses.includes(u) ? s.uses.filter((x) => x !== u) : [...s.uses, u] });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <Panel title="Your home">
        <div className="space-y-5">
          <Segmented<Where>
            label="Where do you live?"
            value={s.where}
            onChange={(where) => set({ where })}
            options={[
              ["town", "In a town"],
              ["acreage", "Acreage or farm"],
              ["remote", "Remote"],
            ]}
          />
          <Field label="People at home">
            <TextInput type="number" min={1} max={12} inputMode="numeric" value={s.people} onChange={(e) => set({ people: e.target.value })} />
          </Field>
          <fieldset>
            <legend className="text-sm font-medium">What do you use it for?</legend>
            <div className="mt-1.5 space-y-2">
              {useLabels.map(([k, l]) => (
                <label key={k} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-2.5 has-[:checked]:border-sky-600 has-[:checked]:bg-sky-50">
                  <input type="checkbox" checked={s.uses.includes(k)} onChange={() => toggle(k)} className="size-4 accent-sky-700" />
                  <span className="text-sm">{l}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </Panel>

      <div className="space-y-6">
        <div className="rounded-3xl bg-sky-800 p-6 text-white sm:p-8">
          <p className="text-sm text-sky-100">Aim for at least</p>
          <p className="font-display text-4xl font-bold">{need} Mbps download</p>
          <p className="mt-2 text-sky-100">
            {s.uses.includes("work") ? "and at least 10 Mbps upload for clear video calls. " : ""}
            Canada&apos;s target for every home is 50 Mbps down and 10 Mbps up.
          </p>
        </div>

        <Panel title="What to look into, best first">
          <ol className="space-y-3">
            {ranked.map((t, i) => (
              <li key={t.id} className={`rounded-2xl border p-4 ${t.meets ? "border-line" : "border-dashed border-line opacity-80"}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">
                    <span className="mr-2 text-ink-soft">{i + 1}.</span>
                    {t.name}
                  </p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${t.meets ? "bg-pine-100 text-pine-800" : "bg-wheat-100 text-ink"}`}>
                    {t.meets ? "Should meet your needs" : "May fall short"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink-soft">{t.what} Usually {t.speed[0]} to {t.speed[1]} Mbps.</p>
                <p className="mt-2 text-sm"><strong>Good:</strong> {t.good}</p>
                <p className="mt-1 text-sm"><strong>Watch for:</strong> {t.watch}</p>
                <p className="mt-1 text-xs text-ink-soft">Examples: {t.examples}</p>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel title="Next steps">
          <ul className="space-y-3 text-sm">
            <li>
              <a {...ext} className="font-semibold text-sky-700 underline underline-offset-2" href="https://ised-isde.canada.ca/app/scr/sittibc/web/bbmap?lang=eng#!/map">
                Check the National Broadband Map
              </a>{" "}
              to see which speeds are offered at your address and whether a funded build is coming.
            </li>
            <li>Ask two or three neighbours what they use and how it holds up in winter. Real experience beats advertised speeds.</li>
            <li>
              Got a letter about the{" "}
              <a {...ext} className="font-semibold text-sky-700 underline underline-offset-2" href="https://ised-isde.canada.ca/site/ised/en/programs-and-initiatives/connecting-families-initiative">
                Connecting Families
              </a>{" "}
              program? It offers $10 and $20 a month plans to eligible families and low-income seniors.
            </li>
            <li>
              Service not what you were promised? Talk to your provider first. If that doesn&apos;t fix it,{" "}
              <a {...ext} className="font-semibold text-sky-700 underline underline-offset-2" href="https://www.ccts-cprst.ca/complaints">
                file a free complaint with the CCTS
              </a>
              .
            </li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/* ---------------- Travel ---------------- */

function Travel() {
  const [s, set] = useLocalState("ea.rural.trip", { town: "Red Deer", km: "150", l100: "10.5", gas: "1.35", wear: true, fare: "" });
  const ops = operatorsFor(s.town);
  const km = Math.max(0, Number(s.km) || 0);
  const cost = driveCost(km, Number(s.l100) || 0, Number(s.gas) || 0, s.wear ? 0.15 : 0);
  const fare = Number(s.fare) || 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Buses from your area">
        <Field label="Your town or nearest stop">
          <SelectInput value={s.town} onChange={(town) => set({ town })} options={towns.map((t) => [t, t] as const)} />
        </Field>
        {ops.length ? (
          <ul className="mt-5 space-y-3">
            {ops.map((o) => {
              const to = o.serves.filter((x) => x !== s.town);
              return (
                <li key={o.name} className="rounded-2xl border border-line p-4">
                  <p className="font-semibold">
                    {o.url ? (
                      <a {...ext} href={o.url} className="text-sky-700 underline underline-offset-2">
                        {o.name}
                      </a>
                    ) : (
                      o.name
                    )}
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">
                    Also stops in {to.join(", ")}.{o.note ? ` ${o.note}.` : ""}
                  </p>
                  {!o.url && <p className="mt-1 text-xs text-ink-soft">No website listed. Ask at your town office for contact details.</p>}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-5 text-ink-soft">No intercity bus listed for this town.</p>
        )}
        <p className="mt-5 text-sm text-ink-soft">
          Not listed? See the full{" "}
          <a {...ext} href="https://511.alberta.ca/busservice" className="font-semibold text-sky-700 underline underline-offset-2">
            Alberta 511 bus list
          </a>
          , and ask your town or county office about seniors&apos; vans, medical rides and on-demand transit. Many are run by local societies.
        </p>
      </Panel>

      <Panel title="Drive or take the bus?">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Distance one way (km)">
            <TextInput type="number" min={0} inputMode="decimal" value={s.km} onChange={(e) => set({ km: e.target.value })} />
          </Field>
          <Field label="Fuel use (L/100 km)" hint="Trucks are often 12 to 16.">
            <TextInput type="number" min={0} step="0.1" inputMode="decimal" value={s.l100} onChange={(e) => set({ l100: e.target.value })} />
          </Field>
          <Field label="Gas price ($ per litre)">
            <TextInput type="number" min={0} step="0.01" inputMode="decimal" value={s.gas} onChange={(e) => set({ gas: e.target.value })} />
          </Field>
          <Field label="Round-trip bus fare ($)" hint="From the bus company's website.">
            <TextInput type="number" min={0} step="0.01" inputMode="decimal" value={s.fare} placeholder="Optional" onChange={(e) => set({ fare: e.target.value })} />
          </Field>
        </div>
        <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={s.wear} onChange={(e) => set({ wear: e.target.checked })} className="size-4 accent-sky-700" />
          Include wear and tear (about 15¢ per km for tires, oil and repairs)
        </label>

        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-snow p-4">
            <dt className="text-sm text-ink-soft">Driving, {cost.km} km round trip</dt>
            <dd className="font-display text-2xl font-bold">{money(cost.total)}</dd>
            <dd className="text-xs text-ink-soft">
              {money(cost.fuel)} fuel{s.wear ? ` + ${money(cost.wear)} wear` : ""}
            </dd>
          </div>
          <div className="rounded-2xl bg-snow p-4">
            <dt className="text-sm text-ink-soft">Bus, per person</dt>
            <dd className="font-display text-2xl font-bold">{fare ? money(fare) : "Add a fare"}</dd>
            {fare > 0 && (
              <dd className="text-xs text-ink-soft">
                {fare < cost.total ? `${money(cost.total - fare)} less than driving alone` : `Driving is cheaper by ${money(fare - cost.total)}`}
              </dd>
            )}
          </div>
        </dl>
        {fare > 0 && fare < cost.total && (
          <p className="mt-4 text-sm text-ink-soft">With passengers, driving gets cheaper per person. Two people driving pay about {money(cost.total / 2)} each.</p>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- Services ---------------- */

const services = [
  { name: "Health Link 811", what: "Talk to a nurse any time, day or night. They can tell you where the nearest open care is.", href: "tel:811", link: "Call 811" },
  { name: "211 Alberta", what: "Find local help with food, housing, transport, seniors' services and more.", href: "tel:211", link: "Call 211" },
  { name: "Rural health in Alberta", what: "The province's plan for rural care, and news on mobile screening and new clinics.", href: "https://www.alberta.ca/rural-and-remote-health-care", link: "Read more" },
  { name: "Alberta 511", what: "Road conditions, closures and highway cameras before you head out.", href: "https://511.alberta.ca/map", link: "Open map" },
  { name: "Find a doctor", what: "Family doctors and nurse practitioners taking new patients, by town.", href: "https://albertafindaprovider.ca", link: "Search" },
  { name: "Alberta Emergency Alert", what: "Wildfire, flood and other emergency alerts for your area.", href: "https://www.alberta.ca/emergencyalerts", link: "See alerts" },
] as const;

function Services() {
  return (
    <div className="space-y-6">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((x) => (
          <li key={x.name} className="flex flex-col rounded-3xl border border-line bg-white p-6">
            <h3 className="font-display text-lg font-bold">{x.name}</h3>
            <p className="mt-2 flex-1 text-sm text-ink-soft">{x.what}</p>
            <a href={x.href} {...(x.href.startsWith("http") ? ext : {})} className="mt-4 self-start rounded-full bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800">
              {x.link}
            </a>
          </li>
        ))}
      </ul>
      <Panel title="Ask your town or county office about">
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {[
            "Seniors' and medical transportation (often volunteer drivers or a society van)",
            "Family and Community Support Services (FCSS) programs",
            "Registry agent hours, including any travelling or part-time offices",
            "Mobile health clinics and screening visits",
            "Library programs, which often lend internet hotspots and laptops",
            "Local broadband projects and when they reach your road",
          ].map((t) => (
            <li key={t} className="flex gap-2 rounded-xl bg-snow px-4 py-2.5">
              <span aria-hidden="true" className="text-pine-600">●</span>
              {t}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

/* ---------------- Board ---------------- */

function Board() {
  return (
    <Panel title="Rides and swap board">
      <p>A shared board for rides into the city and local buy, sell and swap posts is planned for later.</p>
      <p className="mt-2 text-ink-soft">
        It needs a safe way to post and reply, with moderation, so it will arrive after the site has a database. Until then, your town&apos;s community board, library or local social media groups are the best place to ask.
      </p>
    </Panel>
  );
}
