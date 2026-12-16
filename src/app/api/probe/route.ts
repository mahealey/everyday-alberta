// TEMPORARY: schema discovery for government feeds. Remove before merge.
const ALLOWED = ["api.weather.gc.ca", "maps.alberta.ca", "511.alberta.ca"];

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams.get("u");
  if (!u) return new Response("missing u", { status: 400 });
  const target = new URL(u);
  if (!ALLOWED.includes(target.hostname)) return new Response("host not allowed", { status: 403 });
  const r = await fetch(target, { headers: { "User-Agent": "EverydayAlberta/0.1" }, cache: "no-store" });
  const text = await r.text();
  return new Response(`status ${r.status}\n${text.slice(0, 6000)}`, { headers: { "content-type": "text/plain" } });
}
