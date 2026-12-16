/** Rural Connect data. Sources checked Dec 16, 2026. */

export const LAST_CHECKED = "December 16, 2026";

/* ---------------- Internet ---------------- */

export type Where = "town" | "acreage" | "remote";
export type Use = "basic" | "streaming" | "work" | "gaming";

export type Tech = {
  id: string;
  name: string;
  what: string;
  good: string;
  watch: string;
  /** Typical real-world download range in Mbps. */
  speed: [number, number];
  /** Where it is usually available. */
  where: Where[];
  latencyOk: boolean;
  examples: string;
};

export const techs: Tech[] = [
  {
    id: "fibre",
    name: "Fibre",
    what: "Glass cable to your home. The best connection there is.",
    good: "Fastest and most reliable. Upload is as fast as download, which is great for video calls.",
    watch: "Mostly in towns and new rural builds. Ask if your area is on a funded build list.",
    speed: [300, 3000],
    where: ["town", "acreage"],
    latencyOk: true,
    examples: "TELUS PureFibre, local fibre co-ops and municipal networks",
  },
  {
    id: "cable",
    name: "Cable",
    what: "The same line as cable TV.",
    good: "Fast downloads and widely available in towns.",
    watch: "Upload is much slower than download. Rarely reaches acreages.",
    speed: [75, 1000],
    where: ["town"],
    latencyOk: true,
    examples: "Rogers (formerly Shaw)",
  },
  {
    id: "fixed-wireless",
    name: "Fixed wireless",
    what: "A dish on your house pointed at a nearby tower.",
    good: "Often the best value on acreages and farms. Low delay, so video calls work well.",
    watch: "Needs a clear line of sight to the tower. Trees, hills and heavy snow can affect it.",
    speed: [10, 100],
    where: ["town", "acreage", "remote"],
    latencyOk: true,
    examples: "Xplore, regional wireless providers and county networks",
  },
  {
    id: "cellular",
    name: "5G or LTE home internet",
    what: "A home modem that uses the cell network.",
    good: "Quick to set up with no installer. Works well near a strong cell tower.",
    watch: "Speeds drop at busy times. Some plans have data caps. Check signal at your house first.",
    speed: [25, 300],
    where: ["town", "acreage"],
    latencyOk: true,
    examples: "Rogers, TELUS and Bell home internet plans",
  },
  {
    id: "leo",
    name: "Low-orbit satellite",
    what: "A small dish that talks to satellites flying close to Earth.",
    good: "Works almost anywhere with an open view of the northern sky. Good for remote places.",
    watch: "Higher up-front cost for the dish. Can slow down in heavy snow or at busy times.",
    speed: [50, 250],
    where: ["acreage", "remote"],
    latencyOk: true,
    examples: "Starlink and similar services",
  },
  {
    id: "geo",
    name: "Traditional satellite",
    what: "A dish that talks to a satellite far above the equator.",
    good: "Available nearly everywhere.",
    watch: "Long delay makes video calls and gaming hard. Usually has data limits. Use it as a last resort.",
    speed: [10, 50],
    where: ["remote"],
    latencyOk: false,
    examples: "Older satellite internet plans",
  },
];

/** Rough download speed a household needs, in Mbps. */
export function speedNeeded(people: number, uses: Use[]) {
  const per = uses.includes("work") || uses.includes("gaming") ? 25 : uses.includes("streaming") ? 15 : 5;
  const base = uses.includes("work") ? 50 : 10;
  return Math.max(base, Math.ceil((per * people) / 5) * 5);
}

export function rankTechs(where: Where, need: number, uses: Use[]) {
  const needsLowDelay = uses.includes("work") || uses.includes("gaming");
  return techs
    .filter((t) => t.where.includes(where))
    .map((t) => {
      const meets = t.speed[1] >= need && (!needsLowDelay || t.latencyOk);
      return { ...t, meets };
    })
    .sort((a, b) => Number(b.meets) - Number(a.meets));
}

/* ---------------- Getting around ---------------- */

export type Operator = { name: string; serves: string[]; url?: string; note?: string };

/** From Alberta 511's intercity bus list. Local city transit systems are left out. */
export const operators: Operator[] = [
  { name: "Red Arrow", serves: ["Edmonton", "Red Deer", "Calgary", "Fort McMurray", "Lethbridge"], url: "https://www.redarrow.ca", note: "Plus smaller stops along the way" },
  { name: "Ebus", serves: ["Edmonton", "Calgary", "Grande Prairie", "Fort McMurray", "Jasper", "Red Deer", "Leduc", "Airdrie"], url: "https://www.myebus.ca", note: "Plus other stops" },
  { name: "Cold Shot", serves: ["Edmonton", "Red Deer", "Calgary", "Grande Prairie", "Jasper", "Fort McMurray"], url: "https://www.coldshot.ca", note: "Plus many smaller communities" },
  { name: "FlixBus", serves: ["Edmonton", "Red Deer", "Calgary", "Canmore", "Banff", "Okotoks", "Claresholm", "Fort Macleod", "Lethbridge"], url: "https://www.flixbus.ca" },
  { name: "Rider Express", serves: ["Canmore", "Calgary", "Medicine Hat"], url: "https://www.riderexpress.ca", note: "BC border to Saskatchewan border" },
  { name: "Northern Express Bus Line", serves: ["Edmonton", "Grande Prairie", "Jasper", "Hinton"], url: "https://www.northernexpressbusline.ca", note: "Many northern and central stops" },
  { name: "J & L Shuttle Service", serves: ["Medicine Hat", "Redcliff", "Brooks", "Lethbridge", "Calgary", "Okotoks", "High River"], url: "https://www.jandlshuttle.com" },
  { name: "Sundog Tours", serves: ["Banff", "Jasper", "Hinton", "Edson", "Edmonton"], url: "https://www.sundogtours.com" },
  { name: "Brewster Express", serves: ["Calgary", "Banff", "Jasper"], url: "https://www.brewster.ca" },
  { name: "Banff Airporter", serves: ["Calgary", "Canmore", "Banff", "Lake Louise"], url: "https://www.banffairporter.com" },
  { name: "Go Coach", serves: ["Calgary", "Sherwood Park", "Lloydminster", "St. Albert", "Fort Saskatchewan"], url: "https://www.gocoach.ca" },
  { name: "RTB Tours and Shuttles", serves: ["Calgary", "Banff", "Drumheller"], url: "https://www.rtbtours.ca" },
  { name: "Grande Cache Community Bus", serves: ["Grande Cache", "Grande Prairie", "Hinton"], url: "https://www.mdgreenview.ab.ca/residents/grande-cache-community-bus" },
  { name: "Bashaw Bus Society", serves: ["Bashaw", "Ferintosh", "Edberg", "New Norway", "Camrose"], url: "https://www.bashawcrc.com/bashaw-bus-society" },
  { name: "Rimbey Express", serves: ["Rimbey", "Lacombe", "Blackfalds", "Ponoka", "Red Deer", "Eckville", "Sylvan Lake"] },
  { name: "Northland Travel", serves: ["Lac La Biche", "Boyle", "Edmonton"] },
  { name: "Pacific Western", serves: ["Edmonton", "Fort McMurray"], url: "https://www.pwt.ca" },
  { name: "Fort McKay Métis Group", serves: ["Fort McMurray", "Anzac", "Conklin", "Janvier"] },
  { name: "Coalhurst Shuttle", serves: ["Coalhurst", "Lethbridge"] },
  { name: "Langdon Shuttle", serves: ["Langdon", "Calgary"] },
];

const cities = new Set(["Calgary", "Edmonton"]);
export const towns = [...new Set(operators.flatMap((o) => o.serves))].filter((t) => !cities.has(t)).sort();

export const operatorsFor = (town: string) => operators.filter((o) => o.serves.includes(town));

/** Driving cost for a round trip, using fuel only plus an optional wear-and-tear allowance. */
export function driveCost(kmOneWay: number, lPer100: number, pricePerL: number, wearPerKm: number) {
  const km = kmOneWay * 2;
  const fuel = (km * lPer100 * pricePerL) / 100;
  return { km, fuel, wear: km * wearPerKm, total: fuel + km * wearPerKm };
}
