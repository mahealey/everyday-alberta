"use client";

import { useEffect, useState } from "react";
import { AlertCard, Loading, SourceNote, fmtTime } from "@/components/live-bits";
import { Field, Panel, SelectInput, Tabs, TextInput, useLocalState } from "@/components/ui";
import type { Alert, Aqhi } from "@/lib/eccc";
import { communities } from "@/lib/places-ab";

type Tab = "air" | "family" | "gobag";

export function SmokeWildfire() {
  const [tab, setTab] = useState<Tab>("air");
  return (
    <div className="space-y-6">
      <Tabs
        label="Smoke and Wildfire sections"
        tabs={[
          ["air", "Air quality and alerts"],
          ["family", "Family check-in"],
          ["gobag", "Go-bag checklist"],
        ]}
        value={tab}
        onChange={setTab}
      />
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "air" && <Air />}
        {tab === "family" && <Family />}
        {tab === "gobag" && <GoBag />}
      </div>
    </div>
  );
}

/* ---------------- Air quality ---------------- */

function aqhiBand(n: number) {
  if (n <= 3) return { label: "Low risk", cls: "bg-pine-600 text-white", msg: "Ideal air quality for outdoor activities.", risk: "Enjoy your usual outdoor activities." };
  if (n <= 6) return { label: "Moderate risk", cls: "bg-wheat-400 text-ink", msg: "No need to change your usual outdoor activities unless you have symptoms like coughing or throat irritation.", risk: "If you have heart or lung conditions, consider reducing or rescheduling strenuous activities outdoors if you have symptoms." };
  if (n <= 10) return { label: "High risk", cls: "bg-rose-500 text-white", msg: "Consider reducing or rescheduling strenuous activities outdoors if you have symptoms.", risk: "Children, older adults and people with heart or lung conditions should reduce or reschedule strenuous outdoor activities." };
  return { label: "Very high risk", cls: "bg-rose-700 text-white", msg: "Reduce or reschedule strenuous activities outdoors, especially if you have symptoms.", risk: "Children, older adults and people with heart or lung conditions should avoid strenuous outdoor activities." };
}

type AirData = { place: string; aqhi: Aqhi | null; alerts: Alert[] | null; errors: number; fetchedAt: string };

function Air() {
  const [s, set] = useLocalState("ea.smoke", { place: "calgary" });
  const [data, setData] = useState<AirData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let live = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset while the new place loads
    setData(null);
    setError(false);
    fetch(`/api/air?place=${s.place}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => live && setData(d))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [s.place]);

  const now = data?.aqhi?.current;
  const band = now ? aqhiBand(now.aqhi) : null;
  const peak = data?.aqhi?.forecast.length ? data.aqhi.forecast.reduce((m, f) => (f.aqhi > m.aqhi ? f : m)) : null;

  return (
    <div className="space-y-6">
      <Panel>
        <div className="max-w-sm">
          <Field label="Your community">
            <SelectInput value={s.place} onChange={(v) => set({ place: v })} options={communities.map((c) => [c.id, c.name] as const)} />
          </Field>
        </div>
      </Panel>

      {error && (
        <p className="rounded-2xl bg-rose-50 p-5 text-rose-700">
          We couldn&apos;t reach Environment Canada just now. Try again in a minute, or check{" "}
          <a className="font-semibold underline" href="https://weather.gc.ca/airquality/pages/provincial_summary/ab_e.html" target="_blank" rel="noopener noreferrer">
            weather.gc.ca
          </a>
          .
        </p>
      )}
      {!data && !error && <Loading label="Getting the latest air quality and alerts…" />}

      {data && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="Air Quality Health Index">
            {now && band ? (
              <div aria-live="polite">
                <div className="flex items-center gap-5">
                  <span className={`grid h-24 w-24 shrink-0 place-items-center rounded-3xl font-display text-5xl font-bold ${band.cls}`}>
                    {now.aqhi > 10 ? "10+" : Math.round(now.aqhi)}
                  </span>
                  <div>
                    <p className="text-2xl font-bold">{band.label}</p>
                    <p className="text-sm text-ink-soft">
                      Measured at {data.aqhi!.station} · {fmtTime(now.time)}
                    </p>
                  </div>
                </div>
                <p className="mt-5 leading-relaxed">{band.msg}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{band.risk}</p>
                {data.aqhi!.forecast.length > 0 && (
                  <div className="mt-6">
                    <p className="text-sm font-medium">Next {Math.min(24, data.aqhi!.forecast.length)} hours</p>
                    <div className="mt-2 flex h-20 items-end gap-0.5" aria-hidden="true">
                      {data.aqhi!.forecast.slice(0, 24).map((f) => (
                        <div
                          key={f.time}
                          title={`${fmtTime(f.time)}: ${f.aqhi}`}
                          className={`flex-1 rounded-t ${aqhiBand(f.aqhi).cls.split(" ")[0]}`}
                          style={{ height: `${Math.min(10, f.aqhi) * 8}px` }}
                        />
                      ))}
                    </div>
                    {peak && (
                      <p className="mt-2 text-sm text-ink-soft">
                        Forecast peak: {peak.aqhi} ({aqhiBand(peak.aqhi).label.toLowerCase()}) around {fmtTime(peak.time)}.
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-ink-soft">No air quality station reported near {data.place} in the last hour.</p>
            )}
            <SourceNote>Source: Environment and Climate Change Canada. Updated hourly.</SourceNote>
          </Panel>

          <Panel title={`Alerts near ${data.place}`}>
            {data.alerts === null ? (
              <p className="text-ink-soft">Alerts couldn&apos;t be loaded right now.</p>
            ) : data.alerts.length === 0 ? (
              <p className="rounded-2xl bg-pine-50 px-4 py-3 text-pine-700">No weather or air quality alerts right now.</p>
            ) : (
              <ul className="space-y-3">
                {data.alerts.map((a) => (
                  <AlertCard key={a.id} a={a} />
                ))}
              </ul>
            )}
            <div className="mt-6 space-y-2 rounded-2xl bg-snow p-4 text-sm">
              <p className="font-semibold">Wildfires and evacuations</p>
              <p className="text-ink-soft">Evacuation orders come through Alberta Emergency Alert. Check them first in an emergency.</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  ["Alberta Emergency Alert", "https://www.alberta.ca/emergencyalerts"],
                  ["Wildfire status map", "https://experience.arcgis.com/experience/0e45bd0ef9814d5e9ec3f87900a4cfe9"],
                  ["Alberta Wildfire", "https://www.alberta.ca/alberta-wildfire"],
                ].map(([l, u]) => (
                  <a key={u} href={u} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-3 py-1.5 font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50">
                    {l} ↗
                  </a>
                ))}
              </div>
            </div>
            <SourceNote>Weather alerts from Environment and Climate Change Canada. Checked {fmtTime(data.fetchedAt)}.</SourceNote>
          </Panel>
        </div>
      )}

      <Panel title="When it's smoky">
        <ul className="grid gap-3 text-sm leading-relaxed sm:grid-cols-2">
          <li>• Keep windows and doors closed, and set your furnace or air system to recirculate.</li>
          <li>• A portable air cleaner with a HEPA filter can make one room much cleaner. Pick a bedroom.</li>
          <li>• A well-fitted N95 respirator protects much better than a cloth or surgical mask.</li>
          <li>• Watch for headaches, coughing, wheezing or chest tightness. Call Health Link 811 for advice, or 911 in an emergency.</li>
        </ul>
      </Panel>
    </div>
  );
}

/* ---------------- Family check-in ---------------- */

type Member = { id: string; name: string; status: "unknown" | "safe" | "help"; note: string; updated: string };

function Family() {
  const [s, set] = useLocalState("ea.smoke.family", { me: "", where: "", members: [] as Member[] });
  const [name, setName] = useState("");

  const msg = `${s.me || "I"}: I'm safe${s.where ? ` at ${s.where}` : ""}. ${new Date().toLocaleString("en-CA", { hour: "numeric", minute: "2-digit", month: "short", day: "numeric" })}`;
  const update = (id: string, patch: Partial<Member>) =>
    set({ members: s.members.map((m) => (m.id === id ? { ...m, ...patch, updated: new Date().toISOString() } : m)) });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Tell your family you're safe">
        <div className="space-y-4">
          <Field label="Your name">
            <TextInput value={s.me} onChange={(e) => set({ me: e.target.value })} />
          </Field>
          <Field label="Where you are" hint="e.g. the evacuation centre at Bonnyville Arena, or Aunt Jo's in Red Deer">
            <TextInput value={s.where} onChange={(e) => set({ where: e.target.value })} />
          </Field>
          <p className="rounded-2xl bg-snow p-4">{msg}</p>
          <div className="flex flex-wrap gap-3">
            <a href={`sms:?&body=${encodeURIComponent(msg)}`} className="rounded-full bg-sky-700 px-5 py-2.5 font-semibold text-white hover:bg-sky-800">
              Send as text
            </a>
            <button onClick={() => navigator.clipboard.writeText(msg)} className="rounded-full px-5 py-2.5 font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50">
              Copy
            </button>
          </div>
          <p className="text-xs text-ink-soft">Texts often get through when calls don&apos;t. Keep messages short.</p>
        </div>
      </Panel>

      <Panel title="Who have you heard from?">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            set({ members: [...s.members, { id: crypto.randomUUID(), name: name.trim(), status: "unknown", note: "", updated: "" }] });
            setName("");
          }}
        >
          <TextInput placeholder="Add a family member" value={name} onChange={(e) => setName(e.target.value)} className="!mt-0" aria-label="Family member's name" />
          <button className="shrink-0 rounded-xl bg-sky-700 px-4 font-semibold text-white">Add</button>
        </form>
        <ul className="mt-4 space-y-3">
          {s.members.map((m) => (
            <li key={m.id} className="rounded-2xl border border-line p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{m.name}</p>
                <button onClick={() => set({ members: s.members.filter((x) => x.id !== m.id) })} className="text-xs font-semibold text-rose-600">
                  Remove
                </button>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-sm" role="group" aria-label={`Status for ${m.name}`}>
                {(
                  [
                    ["safe", "✓ Safe", "bg-pine-600 text-white"],
                    ["help", "Needs help", "bg-rose-600 text-white"],
                    ["unknown", "Not heard", "bg-snow text-ink ring-1 ring-line"],
                  ] as const
                ).map(([k, l, on]) => (
                  <button
                    key={k}
                    aria-pressed={m.status === k}
                    onClick={() => update(m.id, { status: k })}
                    className={`rounded-xl px-2 py-2 font-semibold ${m.status === k ? on : "text-ink-soft ring-1 ring-line"}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <input
                value={m.note}
                onChange={(e) => update(m.id, { note: e.target.value })}
                placeholder="Where are they?"
                aria-label={`Note for ${m.name}`}
                className="mt-2 w-full rounded-xl border border-line px-3 py-2 text-sm"
              />
            </li>
          ))}
        </ul>
        {s.members.length === 0 && <p className="mt-4 text-sm text-ink-soft">Add the people you need to hear from in an emergency.</p>}
        <p className="mt-4 text-xs text-ink-soft">Saved on this device only.</p>
      </Panel>
    </div>
  );
}

/* ---------------- Go-bag ---------------- */

const goBag: Record<string, string[]> = {
  "Water and food": ["Water: 2 litres per person per day, for 3 days", "Non-perishable food for 3 days", "Manual can opener"],
  "Health": ["Prescription medications and copies of prescriptions", "First aid kit", "N95 masks", "Glasses or contacts"],
  "Power and light": ["Flashlight and extra batteries", "Phone chargers and a power bank", "Battery or crank radio"],
  "Documents and money": ["ID, health cards and insurance papers (or photos of them)", "Some cash in small bills", "Emergency contact list on paper"],
  "Clothing and comfort": ["Change of clothes and sturdy shoes", "Warm layers and rain gear", "Blankets or sleeping bags"],
  "Family and pets": ["Baby supplies: formula, diapers", "Pet food, leash, carrier and vet records", "Spare car and house keys"],
};

function GoBag() {
  const [done, set] = useLocalState("ea.smoke.gobag", {} as Record<string, boolean>);
  const total = Object.values(goBag).flat().length;
  const count = Object.values(done).filter(Boolean).length;
  return (
    <div className="space-y-6">
      <Panel>
        <p className="text-lg">
          <strong>
            {count} of {total}
          </strong>{" "}
          packed. Keep your bag by the door during wildfire season, and be ready to leave on short notice.
        </p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-snow">
          <div className="h-full rounded-full bg-pine-600 transition-all" style={{ width: `${(count / total) * 100}%` }} />
        </div>
      </Panel>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Object.entries(goBag).map(([group, items]) => (
          <Panel key={group} title={group}>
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
