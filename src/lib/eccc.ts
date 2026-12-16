/**
 * Environment and Climate Change Canada MSC GeoMet OGC API (no key needed).
 * https://api.weather.gc.ca — collections: aqhi-observations-realtime,
 * aqhi-forecasts-realtime, weather-alerts.
 */

const BASE = "https://api.weather.gc.ca/collections";

type Feature<P> = { geometry: { type: string; coordinates: unknown }; properties: P };
type FC<P> = { features: Feature<P>[] };

async function get<P>(url: string): Promise<FC<P>> {
  const r = await fetch(url, { headers: { "User-Agent": "EverydayAlberta/1.0" }, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`ECCC ${r.status}`);
  return r.json();
}

const bbox = (lat: number, lon: number, d: number) => `${lon - d},${lat - d},${lon + d},${lat + d}`;

const dist = (aLat: number, aLon: number, bLat: number, bLon: number) =>
  Math.hypot(aLat - bLat, (aLon - bLon) * Math.cos(((aLat + bLat) / 2) * (Math.PI / 180)));

export type Aqhi = {
  station: string;
  locationId: string;
  distanceKm: number;
  current: { aqhi: number; time: string } | null;
  forecast: { aqhi: number; time: string }[];
};

type ObsProps = { aqhi: number; location_id: string; location_name_en: string; observation_datetime: string };
type FcstProps = { aqhi: number; location_id: string; location_name_en: string; forecast_datetime: string; publication_datetime: string };

export async function getAqhi(lat: number, lon: number): Promise<Aqhi | null> {
  const obs = await get<ObsProps>(`${BASE}/aqhi-observations-realtime/items?f=json&latest=true&bbox=${bbox(lat, lon, 2)}&limit=100`);
  if (!obs.features.length) return null;
  const nearest = obs.features
    .map((f) => {
      const [x, y] = f.geometry.coordinates as [number, number];
      return { f, d: dist(lat, lon, y, x) };
    })
    .sort((a, b) => a.d - b.d)[0];

  const id = nearest.f.properties.location_id;
  let forecast: Aqhi["forecast"] = [];
  try {
    const fc = await get<FcstProps>(`${BASE}/aqhi-forecasts-realtime/items?f=json&location_id=${encodeURIComponent(id)}&limit=500`);
    const latestPub = fc.features.reduce((m, f) => (f.properties.publication_datetime > m ? f.properties.publication_datetime : m), "");
    const now = new Date().toISOString();
    forecast = fc.features
      .filter((f) => f.properties.publication_datetime === latestPub && f.properties.forecast_datetime >= now)
      .map((f) => ({ aqhi: f.properties.aqhi, time: f.properties.forecast_datetime }))
      .sort((a, b) => a.time.localeCompare(b.time))
      .slice(0, 48);
  } catch {}

  return {
    station: nearest.f.properties.location_name_en,
    locationId: id,
    distanceKm: Math.round(nearest.d * 111),
    current: { aqhi: nearest.f.properties.aqhi, time: nearest.f.properties.observation_datetime },
    forecast,
  };
}

export type Alert = {
  id: string;
  name: string;
  type: string;
  area: string;
  colour: string;
  text: string;
  expires: string;
};

type AlertProps = {
  id: string;
  alert_name_en: string;
  alert_type: string;
  feature_name_en: string;
  risk_colour_en: string;
  alert_text_en: string;
  expiration_datetime: string;
  status_en?: string;
};

/** Active weather alerts touching a bounding box (lon/lat order). */
export async function getAlerts(box: [number, number, number, number]): Promise<Alert[]> {
  const fc = await get<AlertProps>(`${BASE}/weather-alerts/items?f=json&bbox=${box.join(",")}&limit=200`);
  const now = new Date().toISOString();
  const seen = new Set<string>();
  const out: Alert[] = [];
  for (const { properties: p } of fc.features) {
    if (p.expiration_datetime && p.expiration_datetime < now) continue;
    if (p.status_en && /ended|cancel/i.test(p.status_en)) continue;
    const key = `${p.alert_name_en}|${p.feature_name_en}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      id: p.id,
      name: p.alert_name_en,
      type: p.alert_type,
      area: p.feature_name_en,
      colour: p.risk_colour_en,
      text: p.alert_text_en,
      expires: p.expiration_datetime,
    });
  }
  return out;
}

export const aroundPoint = (lat: number, lon: number, d = 0.3): [number, number, number, number] => [lon - d, lat - d, lon + d, lat + d];
export type Verdict = "go" | "caution" | "wait";
