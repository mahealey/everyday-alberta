import { getAlerts, getAqhi, aroundPoint } from "@/lib/eccc";
import { communities } from "@/lib/places-ab";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("place");
  const place = communities.find((c) => c.id === id);
  if (!place) return Response.json({ error: "Unknown place" }, { status: 400 });

  const [aqhi, alerts] = await Promise.allSettled([getAqhi(place.lat, place.lon), getAlerts(aroundPoint(place.lat, place.lon))]);
  return Response.json(
    {
      place: place.name,
      aqhi: aqhi.status === "fulfilled" ? aqhi.value : null,
      alerts: alerts.status === "fulfilled" ? alerts.value : null,
      errors: [aqhi, alerts].filter((r) => r.status === "rejected").length,
      fetchedAt: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
  );
}
