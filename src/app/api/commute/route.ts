import { type Alert, getAlerts, aroundPoint } from "@/lib/eccc";
import { routes } from "@/lib/places-ab";

import type { Verdict } from "@/lib/eccc";

const level = (a: Alert): Verdict => {
  const t = `${a.type} ${a.name}`.toLowerCase();
  if (t.includes("warning")) return "wait";
  return "caution";
};

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("route");
  const route = routes.find((r) => r.id === id);
  if (!route) return Response.json({ error: "Unknown route" }, { status: 400 });

  const results = await Promise.allSettled(route.waypoints.map((w) => getAlerts(aroundPoint(w.lat, w.lon, 0.25))));
  const stops = route.waypoints.map((w, i) => {
    const r = results[i];
    const alerts = r.status === "fulfilled" ? r.value : null;
    const verdict: Verdict | null = alerts
      ? alerts.reduce<Verdict>((v, a) => (level(a) === "wait" || v === "wait" ? "wait" : "caution"), alerts.length ? "caution" : "go")
      : null;
    return { name: w.name, alerts, verdict };
  });
  const known = stops.filter((s) => s.verdict);
  const verdict: Verdict | null = known.length
    ? known.some((s) => s.verdict === "wait")
      ? "wait"
      : known.some((s) => s.verdict === "caution")
        ? "caution"
        : "go"
    : null;

  return Response.json(
    { route: route.name, verdict, stops, partial: known.length < stops.length, fetchedAt: new Date().toISOString() },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
  );
}
