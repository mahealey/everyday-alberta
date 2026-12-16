/** Alberta communities with approximate coordinates (city centre). */
export const communities = [
  { id: "calgary", name: "Calgary", lat: 51.045, lon: -114.06 },
  { id: "edmonton", name: "Edmonton", lat: 53.546, lon: -113.49 },
  { id: "red-deer", name: "Red Deer", lat: 52.268, lon: -113.811 },
  { id: "lethbridge", name: "Lethbridge", lat: 49.694, lon: -112.833 },
  { id: "medicine-hat", name: "Medicine Hat", lat: 50.04, lon: -110.677 },
  { id: "grande-prairie", name: "Grande Prairie", lat: 55.171, lon: -118.795 },
  { id: "fort-mcmurray", name: "Fort McMurray", lat: 56.726, lon: -111.381 },
  { id: "airdrie", name: "Airdrie", lat: 51.292, lon: -114.014 },
  { id: "st-albert", name: "St. Albert", lat: 53.633, lon: -113.626 },
  { id: "okotoks", name: "Okotoks", lat: 50.725, lon: -113.975 },
  { id: "canmore", name: "Canmore", lat: 51.089, lon: -115.359 },
  { id: "banff", name: "Banff", lat: 51.178, lon: -115.571 },
  { id: "jasper", name: "Jasper", lat: 52.873, lon: -118.08 },
  { id: "hinton", name: "Hinton", lat: 53.4, lon: -117.567 },
  { id: "whitecourt", name: "Whitecourt", lat: 54.142, lon: -115.684 },
  { id: "slave-lake", name: "Slave Lake", lat: 55.283, lon: -114.773 },
  { id: "peace-river", name: "Peace River", lat: 56.234, lon: -117.29 },
  { id: "high-level", name: "High Level", lat: 58.516, lon: -117.136 },
  { id: "cold-lake", name: "Cold Lake", lat: 54.464, lon: -110.182 },
  { id: "lloydminster", name: "Lloydminster", lat: 53.278, lon: -110.005 },
  { id: "camrose", name: "Camrose", lat: 53.022, lon: -112.835 },
  { id: "drumheller", name: "Drumheller", lat: 51.463, lon: -112.711 },
  { id: "brooks", name: "Brooks", lat: 50.564, lon: -111.899 },
  { id: "pincher-creek", name: "Pincher Creek", lat: 49.486, lon: -113.95 },
] as const;

export type CommunityId = (typeof communities)[number]["id"];

/** Major highway routes for the Winter Commute Planner, as ordered waypoints. */
export const routes = [
  {
    id: "qe2",
    name: "QE2 / Highway 2: Calgary to Edmonton",
    waypoints: [
      { name: "Calgary", lat: 51.045, lon: -114.06 },
      { name: "Olds", lat: 51.79, lon: -114.106 },
      { name: "Red Deer", lat: 52.268, lon: -113.811 },
      { name: "Leduc", lat: 53.264, lon: -113.552 },
      { name: "Edmonton", lat: 53.546, lon: -113.49 },
    ],
  },
  {
    id: "hwy2-south",
    name: "Highway 2 south: Calgary to Fort Macleod",
    waypoints: [
      { name: "Calgary", lat: 51.045, lon: -114.06 },
      { name: "Okotoks", lat: 50.725, lon: -113.975 },
      { name: "Nanton", lat: 50.35, lon: -113.77 },
      { name: "Fort Macleod", lat: 49.725, lon: -113.41 },
    ],
  },
  {
    id: "hwy1-west",
    name: "Highway 1 west: Calgary to Banff and Lake Louise",
    waypoints: [
      { name: "Calgary", lat: 51.045, lon: -114.06 },
      { name: "Canmore", lat: 51.089, lon: -115.359 },
      { name: "Banff", lat: 51.178, lon: -115.571 },
      { name: "Lake Louise", lat: 51.425, lon: -116.177 },
    ],
  },
  {
    id: "hwy16-west",
    name: "Highway 16 west: Edmonton to Jasper",
    waypoints: [
      { name: "Edmonton", lat: 53.546, lon: -113.49 },
      { name: "Edson", lat: 53.581, lon: -116.439 },
      { name: "Hinton", lat: 53.4, lon: -117.567 },
      { name: "Jasper", lat: 52.873, lon: -118.08 },
    ],
  },
  {
    id: "hwy3",
    name: "Highway 3: Lethbridge to the Crowsnest Pass",
    waypoints: [
      { name: "Lethbridge", lat: 49.694, lon: -112.833 },
      { name: "Fort Macleod", lat: 49.725, lon: -113.41 },
      { name: "Pincher Creek", lat: 49.486, lon: -113.95 },
      { name: "Crowsnest Pass", lat: 49.63, lon: -114.48 },
    ],
  },
  {
    id: "hwy43",
    name: "Highway 43: Edmonton to Grande Prairie",
    waypoints: [
      { name: "Edmonton", lat: 53.546, lon: -113.49 },
      { name: "Whitecourt", lat: 54.142, lon: -115.684 },
      { name: "Valleyview", lat: 55.07, lon: -117.29 },
      { name: "Grande Prairie", lat: 55.171, lon: -118.795 },
    ],
  },
  {
    id: "hwy63",
    name: "Highway 63: Edmonton area to Fort McMurray",
    waypoints: [
      { name: "Edmonton", lat: 53.546, lon: -113.49 },
      { name: "Athabasca", lat: 54.72, lon: -113.29 },
      { name: "Wandering River", lat: 55.2, lon: -112.47 },
      { name: "Fort McMurray", lat: 56.726, lon: -111.381 },
    ],
  },
] as const;

export type RouteId = (typeof routes)[number]["id"];
