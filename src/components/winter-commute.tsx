"use client";

import { useEffect, useState } from "react";
import { AlertCard, Loading, SourceNote, fmtTime } from "@/components/live-bits";
import { Field, Panel, SelectInput, useLocalState } from "@/components/ui";
import type { Alert, Verdict } from "@/lib/eccc";
import { routes } from "@/lib/places-ab";

type Data = {
  route: string;
  verdict: Verdict | null;
  stops: { name: string; alerts: Alert[] | null; verdict: Verdict | null }[];
  partial: boolean;
  fetchedAt: string;
};

const verdictUi: Record<Verdict, { title: string; text: string; cls: string; icon: string }> = {
  go: {
    title: "Good to go",
    text: "No weather warnings along this route right now. Still check road conditions before you leave, since roads can be icy without an alert.",
    cls: "bg-pine-600 text-white",
    icon: "✓",
  },
  caution: {
    title: "Leave with caution",
    text: "There's a weather advisory, watch or statement along the route. Allow extra time, check road conditions and cameras, and slow down.",
    cls: "bg-wheat-400 text-ink",
    icon: "!",
  },
  wait: {
    title: "Consider waiting",
    text: "There's a weather warning along this route. If your trip isn't essential, wait until it ends. If you must go, check road reports and tell someone your route.",
    cls: "bg-rose-600 text-white",
    icon: "✕",
  },
};

export function WinterCommute() {
  const [s, set] = useLocalState("ea.commute", { route: "qe2" });
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let live = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset while the new route loads
    setData(null);
    setError(false);
    fetch(`/api/commute?route=${s.route}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => live && setData(d))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [s.route]);

  const v = data?.verdict ? verdictUi[data.verdict] : null;

  return (
    <div className="space-y-6">
      <Panel>
        <div className="max-w-xl">
          <Field label="Your route">
            <SelectInput value={s.route} onChange={(r) => set({ route: r })} options={routes.map((r) => [r.id, r.name] as const)} />
          </Field>
        </div>
      </Panel>

      {error && (
        <p className="rounded-2xl bg-rose-50 p-5 text-rose-700">
          We couldn&apos;t reach Environment Canada just now. Check{" "}
          <a className="font-semibold underline" href="https://511.alberta.ca/map" target="_blank" rel="noopener noreferrer">
            511 Alberta
          </a>{" "}
          before you go.
        </p>
      )}
      {!data && !error && <Loading label="Checking weather alerts along your route…" />}

      {data && v && (
        <section aria-live="polite" className="overflow-hidden rounded-3xl border border-line bg-white">
          <div className={`flex items-center gap-5 p-6 sm:p-8 ${v.cls}`}>
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/20 font-display text-4xl font-bold" aria-hidden="true">
              {v.icon}
            </span>
            <div>
              <p className="text-sm font-medium opacity-90">{data.route}</p>
              <h2 className="font-display text-3xl font-bold">{v.title}</h2>
            </div>
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-lg leading-relaxed">{v.text}</p>
            {data.partial && <p className="mt-2 text-sm text-wheat-700">Some places along the route couldn&apos;t be checked.</p>}

            <ol className="mt-8 space-y-0">
              {data.stops.map((stop, i) => (
                <li key={stop.name} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < data.stops.length - 1 && <span className="absolute left-[11px] top-6 h-full w-0.5 bg-line" aria-hidden="true" />}
                  <span
                    className={`relative mt-0.5 h-6 w-6 shrink-0 rounded-full border-4 border-white ring-2 ${
                      stop.verdict === "wait" ? "bg-rose-600 ring-rose-200" : stop.verdict === "caution" ? "bg-wheat-400 ring-wheat-100" : stop.verdict === "go" ? "bg-pine-600 ring-pine-50" : "bg-line ring-line"
                    }`}
                    aria-hidden="true"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">{stop.name}</p>
                    {stop.alerts === null ? (
                      <p className="text-sm text-ink-soft">Couldn&apos;t check.</p>
                    ) : stop.alerts.length === 0 ? (
                      <p className="text-sm text-ink-soft">No alerts.</p>
                    ) : (
                      <ul className="mt-2 space-y-2">
                        {stop.alerts.map((a) => (
                          <AlertCard key={a.id} a={a} />
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <SourceNote>
              Weather alerts from Environment and Climate Change Canada, checked {fmtTime(data.fetchedAt)}. Alerts cover
              forecast regions around each place, not the road surface itself.
            </SourceNote>
          </div>
        </section>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Before you go">
          <div className="flex flex-wrap gap-3">
            <a href="https://511.alberta.ca/map" target="_blank" rel="noopener noreferrer" className="rounded-full bg-sky-700 px-5 py-2.5 font-semibold text-white hover:bg-sky-800">
              Road conditions and cameras ↗
            </a>
            <a href="tel:511" className="rounded-full px-5 py-2.5 font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50">
              Call 511
            </a>
          </div>
          <p className="mt-4 text-sm text-ink-soft">
            511 Alberta shows live road conditions, closures, construction and highway cameras across the province.
          </p>
        </Panel>
        <Panel title="Chinooks and blizzards">
          <ul className="space-y-2 text-sm leading-relaxed">
            <li>• <strong>Chinooks</strong> bring warm, strong west winds. Watch for blowing snow, gusts for high-sided vehicles and black ice when temperatures drop again.</li>
            <li>• <strong>Blizzard and snowfall warnings</strong> can make highways like the QE2 impassable. Don&apos;t rely on GPS detours onto rural roads.</li>
            <li>• Keep a winter kit in the car: blanket, warm clothes, scraper, booster cables, shovel, snacks, water and a charged phone.</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
