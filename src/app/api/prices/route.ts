import { createHash } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { getItem, stores, type ItemPrices } from "@/lib/grocery";
import { communities } from "@/lib/places-ab";

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
const sql = url ? neon(url) : null;

let ready: Promise<unknown> | null = null;
function ensureSchema() {
  if (!sql) return null;
  ready ??= sql`
    CREATE TABLE IF NOT EXISTS price_reports (
      id BIGSERIAL PRIMARY KEY,
      item_id TEXT NOT NULL,
      store TEXT NOT NULL,
      city TEXT NOT NULL,
      price NUMERIC(8,2) NOT NULL,
      made_in_alberta BOOLEAN NOT NULL DEFAULT FALSE,
      reporter TEXT NOT NULL,
      reported_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`.then(() => sql`CREATE INDEX IF NOT EXISTS price_reports_city_time ON price_reports (city, reported_at DESC)`);
  return ready;
}

const notConfigured = () => Response.json({ error: "not_configured" }, { status: 503 });

/** Median price per item and store over the last 14 days, so one odd report can't skew it. */
export async function GET(req: Request) {
  if (!sql) return notConfigured();
  const city = new URL(req.url).searchParams.get("city") ?? "";
  if (!communities.some((c) => c.id === city)) return Response.json({ error: "Unknown city" }, { status: 400 });
  await ensureSchema();

  const rows = (await sql`
    SELECT item_id, store,
           percentile_cont(0.5) WITHIN GROUP (ORDER BY price)::float AS price,
           COUNT(*)::int AS reports,
           MAX(reported_at) AS last_reported,
           BOOL_OR(made_in_alberta) AS made_in_alberta
    FROM price_reports
    WHERE city = ${city} AND reported_at > NOW() - INTERVAL '14 days'
    GROUP BY item_id, store`) as { item_id: string; store: string; price: number; reports: number; last_reported: string; made_in_alberta: boolean }[];

  const byItem = new Map<string, ItemPrices>();
  for (const r of rows) {
    const entry = byItem.get(r.item_id) ?? { itemId: r.item_id, stores: [] };
    entry.stores.push({ store: r.store, price: Math.round(r.price * 100) / 100, reports: r.reports, lastReported: r.last_reported, madeInAlberta: r.made_in_alberta });
    byItem.set(r.item_id, entry);
  }
  for (const e of byItem.values()) e.stores.sort((a, b) => a.price - b.price);

  return Response.json({ city, items: [...byItem.values()] }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}

export async function POST(req: Request) {
  if (!sql) return notConfigured();
  let body: { item?: string; store?: string; city?: string; price?: number; madeInAlberta?: boolean };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const item = getItem(body.item ?? "");
  const price = Number(body.price);
  if (!item) return Response.json({ error: "Pick an item from the list." }, { status: 400 });
  if (!stores.includes(body.store as (typeof stores)[number])) return Response.json({ error: "Pick a store from the list." }, { status: 400 });
  if (!communities.some((c) => c.id === body.city)) return Response.json({ error: "Pick a community from the list." }, { status: 400 });
  if (!Number.isFinite(price) || price < item.min || price > item.max)
    return Response.json({ error: `That price looks off for ${item.name} (${item.unit}). Check the size and try again.` }, { status: 400 });

  // Rate limit by a one-way hash of the IP address. The IP itself is never stored.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const reporter = createHash("sha256").update(`${ip}|${process.env.PRICE_SALT ?? "everyday-alberta"}`).digest("hex").slice(0, 32);

  await ensureSchema();
  const [{ n }] = (await sql`SELECT COUNT(*)::int AS n FROM price_reports WHERE reporter = ${reporter} AND reported_at > NOW() - INTERVAL '1 day'`) as { n: number }[];
  if (n >= 40) return Response.json({ error: "Thanks for all your reports today! Please come back tomorrow." }, { status: 429 });

  await sql`
    INSERT INTO price_reports (item_id, store, city, price, made_in_alberta, reporter)
    VALUES (${item.id}, ${body.store}, ${body.city}, ${price}, ${!!body.madeInAlberta}, ${reporter})`;
  return Response.json({ ok: true });
}
