"use client";

import { useEffect, useMemo, useState } from "react";
import { Loading } from "@/components/live-bits";
import { Field, Panel, SelectInput, Tabs, TextInput, useLocalState } from "@/components/ui";
import { items, stores, getItem, type ItemPrices, type StorePrice } from "@/lib/grocery";
import { communities } from "@/lib/places-ab";

type Tab = "compare" | "basket" | "report";
type Data = { city: string; items: ItemPrices[] };
type State = { city: string; localOnly: boolean; basket: string[] };

const money = (n: number) => n.toLocaleString("en-CA", { style: "currency", currency: "CAD" });
const cityOptions = communities.map((c) => [c.id, c.name] as const);
const categories = [...new Set(items.map((i) => i.category))];

function ago(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  return days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
}

export function GroceryTracker() {
  const [tab, setTab] = useState<Tab>("compare");
  const [s, set] = useLocalState<State>("ea.grocery", { city: "calgary", localOnly: false, basket: [] });
  const [data, setData] = useState<Data | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "not_configured" | "error">("loading");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let live = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset while the new city loads
    setStatus("loading");
    fetch(`/api/prices?city=${s.city}`)
      .then(async (r) => {
        if (r.status === 503) return live && setStatus("not_configured");
        if (!r.ok) throw new Error();
        const d = (await r.json()) as Data;
        if (live) {
          setData(d);
          setStatus("ok");
        }
      })
      .catch(() => live && setStatus("error"));
    return () => {
      live = false;
    };
  }, [s.city, reload]);

  // Apply the Made in Alberta filter once, so every view agrees.
  const prices = useMemo(() => {
    const map = new Map<string, StorePrice[]>();
    for (const it of data?.items ?? []) {
      const list = s.localOnly ? it.stores.filter((x) => x.madeInAlberta) : it.stores;
      if (list.length) map.set(it.itemId, list);
    }
    return map;
  }, [data, s.localOnly]);

  const cityName = communities.find((c) => c.id === s.city)?.name ?? "";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 rounded-3xl border border-line bg-white p-6 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label="Your community">
          <SelectInput value={s.city} onChange={(city) => set({ city })} options={cityOptions} />
        </Field>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-2.5 has-[:checked]:border-pine-600 has-[:checked]:bg-pine-50">
          <input type="checkbox" checked={s.localOnly} onChange={(e) => set({ localOnly: e.target.checked })} className="size-4 accent-pine-600" />
          <span className="text-sm font-medium">Made in Alberta only</span>
        </label>
      </div>

      <Tabs
        label="Grocery Price Tracker sections"
        tabs={[
          ["compare", "Compare prices"],
          ["basket", `My basket${s.basket.length ? ` (${s.basket.length})` : ""}`],
          ["report", "Report a price"],
        ]}
        value={tab}
        onChange={setTab}
      />

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {status === "not_configured" && tab !== "report" && <NotReady />}
        {status === "error" && tab !== "report" && (
          <Panel>
            <p>We couldn&apos;t load prices just now. Please try again in a minute.</p>
          </Panel>
        )}
        {status === "loading" && tab !== "report" && <Loading label={`Loading prices for ${cityName}`} />}
        {status === "ok" && tab === "compare" && (
          <Compare prices={prices} cityName={cityName} localOnly={s.localOnly} basket={s.basket} setBasket={(basket) => set({ basket })} goReport={() => setTab("report")} />
        )}
        {status === "ok" && tab === "basket" && <Basket prices={prices} basket={s.basket} setBasket={(basket) => set({ basket })} goCompare={() => setTab("compare")} />}
        {tab === "report" && <Report city={s.city} disabled={status === "not_configured"} onSaved={() => setReload((n) => n + 1)} />}
      </div>

      <HowItWorks />
    </div>
  );
}

function NotReady() {
  return (
    <Panel>
      <p className="font-semibold">Price sharing is being switched on.</p>
      <p className="mt-2 text-ink-soft">The community price list isn&apos;t connected yet. Check back soon. Everything else on this page works.</p>
    </Panel>
  );
}

/* ---------------- Compare ---------------- */

function Compare({
  prices,
  cityName,
  localOnly,
  basket,
  setBasket,
  goReport,
}: {
  prices: Map<string, StorePrice[]>;
  cityName: string;
  localOnly: boolean;
  basket: string[];
  setBasket: (b: string[]) => void;
  goReport: () => void;
}) {
  const [q, setQ] = useState("");
  const shown = items.filter((i) => `${i.name} ${i.category}`.toLowerCase().includes(q.trim().toLowerCase()));
  const toggle = (id: string) => setBasket(basket.includes(id) ? basket.filter((b) => b !== id) : [...basket, id]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-2xl text-ink-soft">
          {prices.size ? (
            <>
              Prices reported by shoppers in <strong className="text-ink">{cityName}</strong> over the last 14 days. Each price is the middle value of all reports, so one typo can&apos;t skew it.
            </>
          ) : (
            <>
              No one has reported {localOnly ? "Made in Alberta " : ""}prices in <strong className="text-ink">{cityName}</strong> in the last 14 days.{" "}
              <button onClick={goReport} className="font-semibold text-sky-700 underline underline-offset-2">
                Be the first to add one
              </button>
              .
            </>
          )}
        </p>
        <div className="w-full sm:w-64">
          <TextInput type="search" placeholder="Search items" aria-label="Search items" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {categories.map((cat) => {
        const list = shown.filter((i) => i.category === cat);
        if (!list.length) return null;
        return (
          <section key={cat}>
            <h2 className="mb-3 font-display text-lg font-bold">{cat}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
              {list.map((i) => {
                const p = prices.get(i.id);
                const best = p?.[0];
                const inBasket = basket.includes(i.id);
                return (
                  <li key={i.id} className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <div className="min-w-48 flex-1">
                        <p className="font-semibold">{i.name}</p>
                        <p className="text-sm text-ink-soft">{i.unit}</p>
                      </div>
                      {best ? (
                        <div className="text-right">
                          <p className="font-display text-xl font-bold text-pine-700">{money(best.price)}</p>
                          <p className="text-xs text-ink-soft">
                            {best.store}
                            {p.length > 1 && ` · cheapest of ${p.length}`}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm text-ink-soft">No recent reports</p>
                      )}
                      <button
                        onClick={() => toggle(i.id)}
                        aria-pressed={inBasket}
                        className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition ${
                          inBasket ? "bg-sky-700 text-white ring-sky-700" : "text-sky-700 ring-line hover:ring-sky-300"
                        }`}
                      >
                        {inBasket ? "In basket" : "Add to basket"}
                      </button>
                    </div>
                    {p && p.length > 1 && (
                      <details className="mt-3 text-sm">
                        <summary className="cursor-pointer font-medium text-sky-700">See all {p.length} stores</summary>
                        <ul className="mt-2 space-y-1">
                          {p.map((x) => (
                            <li key={x.store} className="flex justify-between gap-4 rounded-lg bg-snow px-3 py-1.5">
                              <span>
                                {x.store}
                                {x.madeInAlberta && <span className="ml-2 rounded-full bg-pine-100 px-2 py-0.5 text-xs font-semibold text-pine-800">Made in AB</span>}
                              </span>
                              <span className="text-right">
                                <strong>{money(x.price)}</strong>
                                <span className="ml-2 text-xs text-ink-soft">
                                  {x.reports} {x.reports === 1 ? "report" : "reports"}, {ago(x.lastReported)}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {!shown.length && <p className="text-ink-soft">No items match &ldquo;{q}&rdquo;.</p>}
    </div>
  );
}

/* ---------------- Basket ---------------- */

function Basket({
  prices,
  basket,
  setBasket,
  goCompare,
}: {
  prices: Map<string, StorePrice[]>;
  basket: string[];
  setBasket: (b: string[]) => void;
  goCompare: () => void;
}) {
  if (!basket.length)
    return (
      <Panel>
        <p>Your basket is empty.</p>
        <p className="mt-2 text-ink-soft">
          Add the things you buy every week from{" "}
          <button onClick={goCompare} className="font-semibold text-sky-700 underline underline-offset-2">
            Compare prices
          </button>
          , and we&apos;ll show what the whole list costs at each store. Your basket stays on this device.
        </p>
      </Panel>
    );

  // Total per store, only counting stores that have a recent price for every item.
  const totals = stores
    .map((store) => {
      let total = 0;
      let missing = 0;
      for (const id of basket) {
        const hit = prices.get(id)?.find((x) => x.store === store);
        if (hit) total += hit.price;
        else missing++;
      }
      return { store, total, missing };
    })
    .filter((t) => t.missing < basket.length)
    .sort((a, b) => a.missing - b.missing || a.total - b.total);

  const complete = totals.filter((t) => t.missing === 0);
  const best = complete[0];
  const worst = complete.at(-1);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Panel title="Your basket">
        <ul className="space-y-2">
          {basket.map((id) => {
            const it = getItem(id);
            if (!it) return null;
            return (
              <li key={id} className="flex items-center justify-between gap-3 rounded-xl bg-snow px-4 py-2.5">
                <span>
                  {it.name} <span className="text-sm text-ink-soft">({it.unit})</span>
                </span>
                <button onClick={() => setBasket(basket.filter((b) => b !== id))} className="text-sm font-semibold text-rose-700 hover:underline" aria-label={`Remove ${it.name}`}>
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel title="What it costs by store">
        {best && worst && best !== worst && (
          <p className="mb-5 rounded-2xl bg-pine-50 p-4 text-pine-900">
            <strong>{best.store}</strong> is cheapest for your full basket, about <strong>{money(worst.total - best.total)}</strong> less than {worst.store} each trip.
          </p>
        )}
        {!totals.length ? (
          <p className="text-ink-soft">No recent prices for these items yet in your community.</p>
        ) : (
          <ul className="space-y-2">
            {totals.map((t) => (
              <li key={t.store} className="flex items-center justify-between gap-4 rounded-xl border border-line px-4 py-3">
                <span className="font-medium">{t.store}</span>
                <span className="text-right">
                  <strong className="font-display text-lg">{money(t.total)}</strong>
                  {t.missing > 0 && (
                    <span className="block text-xs text-ink-soft">
                      missing {t.missing} of {basket.length} items
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- Report ---------------- */

function Report({ city, disabled, onSaved }: { city: string; disabled: boolean; onSaved: () => void }) {
  const [item, setItem] = useState(items[0].id);
  const [store, setStore] = useState<string>(stores[0]);
  const [price, setPrice] = useState("");
  const [local, setLocal] = useState(false);
  const [state, setState] = useState<{ kind: "idle" | "saving" | "ok" | "error"; msg?: string }>({ kind: "idle" });
  const it = getItem(item)!;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "saving" });
    try {
      const r = await fetch("/api/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item, store, city, price: Number(price), madeInAlberta: local }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return setState({ kind: "error", msg: d.error === "not_configured" ? "Price sharing isn't switched on yet." : (d.error ?? "Something went wrong. Please try again.") });
      setState({ kind: "ok" });
      setPrice("");
      setLocal(false);
      onSaved();
    } catch {
      setState({ kind: "error", msg: "We couldn't reach the server. Check your connection and try again." });
    }
  }

  const communityName = communities.find((c) => c.id === city)?.name;

  return (
    <Panel title={`Report a price in ${communityName}`}>
      {disabled && <p className="mb-5 rounded-2xl bg-wheat-50 p-4 text-sm">Price sharing isn&apos;t switched on yet, so reports can&apos;t be saved right now.</p>}
      <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
        <Field label="Item" hint={`Report the price for this size: ${it.unit}.`}>
          <SelectInput value={item} onChange={setItem} options={items.map((i) => [i.id, `${i.name}, ${i.unit}`] as const)} />
        </Field>
        <Field label="Store">
          <SelectInput value={store} onChange={setStore} options={stores.map((x) => [x, x] as const)} />
        </Field>
        <Field label="Shelf price" hint="Regular or sale price you saw today, before tax.">
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-4 mt-0.75 -translate-y-1/2 text-ink-soft">$</span>
            <TextInput required inputMode="decimal" type="number" step="0.01" min={it.min} max={it.max} value={price} onChange={(e) => setPrice(e.target.value)} className="pl-8" />
          </div>
        </Field>
        <label className="flex cursor-pointer items-start gap-3 self-end rounded-xl border border-line px-4 py-3 has-[:checked]:border-pine-600 has-[:checked]:bg-pine-50">
          <input type="checkbox" checked={local} onChange={(e) => setLocal(e.target.checked)} className="mt-0.5 size-4 accent-pine-600" />
          <span className="text-sm">
            <span className="font-medium">It had the Made in Alberta label</span>
            <span className="block text-ink-soft">Tick this if the package showed the provincial label.</span>
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <button type="submit" disabled={disabled || state.kind === "saving"} className="rounded-full bg-sky-700 px-6 py-3 font-semibold text-white transition hover:bg-sky-800 disabled:opacity-50">
            {state.kind === "saving" ? "Sending…" : "Share price"}
          </button>
          <p role="status" className={state.kind === "error" ? "text-rose-700" : "text-pine-700"}>
            {state.kind === "ok" && "Thanks! Your price is in."}
            {state.kind === "error" && state.msg}
          </p>
        </div>
      </form>
      <p className="mt-6 text-xs text-ink-soft">We don&apos;t ask for your name or account. To stop spam, we keep a scrambled code made from your internet address, not the address itself.</p>
    </Panel>
  );
}

/* ---------------- How it works ---------------- */

function HowItWorks() {
  return (
    <section className="grid gap-4 rounded-3xl bg-sky-50 p-6 text-sm sm:grid-cols-3 sm:p-8">
      <div>
        <h2 className="font-display text-base font-bold">Prices come from shoppers</h2>
        <p className="mt-1 text-ink-soft">Stores don&apos;t publish price lists, so this works when Albertans share what they see on the shelf. Each report helps your neighbours.</p>
      </div>
      <div>
        <h2 className="font-display text-base font-bold">Fixed sizes keep it fair</h2>
        <p className="mt-1 text-ink-soft">Everyone reports the same {items.length} items in the same sizes, so you&apos;re comparing like with like. Reports older than 14 days drop off.</p>
      </div>
      <div>
        <h2 className="font-display text-base font-bold">Buying local</h2>
        <p className="mt-1 text-ink-soft">Look for the Made in Alberta label on packaging to find products made in the province. Use the filter above to see only those prices.</p>
      </div>
    </section>
  );
}
