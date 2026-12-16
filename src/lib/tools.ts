export type ToolStatus = "live" | "in-progress" | "planned";

export type CategoryId = "money" | "daily-life" | "housing";

export type Tool = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: CategoryId;
  status: ToolStatus;
  icon: IconName;
  highlights: string[];
};

export type IconName =
  | "gift"
  | "bolt"
  | "shield"
  | "cart"
  | "snow"
  | "smoke"
  | "health"
  | "tower"
  | "key"
  | "home";

export const categories: { id: CategoryId; name: string; blurb: string }[] = [
  {
    id: "money",
    name: "Money and cost of living",
    blurb: "Keep more of your paycheque, from power bills to groceries.",
  },
  {
    id: "daily-life",
    name: "Daily life and safety",
    blurb: "Roads, smoke, health care and small-town living, made simpler.",
  },
  {
    id: "housing",
    name: "Housing",
    blurb: "Renting or buying, know your rights and your real costs.",
  },
];

export const tools: Tool[] = [
  {
    slug: "benefit-finder",
    name: "Benefit Finder",
    tagline: "See every program you qualify for, with deadlines.",
    description:
      "Answer a few questions and see the provincial, federal and municipal programs you may qualify for, sorted by deadline, with links to apply.",
    category: "money",
    status: "live",
    icon: "gift",
    highlights: [
      "Provincial, federal, Calgary and Edmonton programs",
      "Deadlines and application windows",
      "Your answers stay in your browser",
    ],
  },
  {
    slug: "bill-optimizer",
    name: "Bill Optimizer",
    tagline: "Regulated rate or fixed contract? Find out what fits.",
    description:
      "Compare the regulated rate with retailers' fixed-rate deals for your power and natural gas usage, and get a heads-up before your contract renews.",
    category: "money",
    status: "in-progress",
    icon: "bolt",
    highlights: [
      "Electricity and natural gas",
      "Regulated rate vs. fixed-rate offers",
      "Contract renewal reminders",
    ],
  },
  {
    slug: "insurance-shopper",
    name: "Insurance Shopper",
    tagline: "Auto and home insurance in plain language.",
    description:
      "Understand your auto and home coverage, track renewal dates, and get reminders to shop around, plus hail-season prep for Calgary's hail alley.",
    category: "money",
    status: "planned",
    icon: "shield",
    highlights: ["Plain-language explainers", "Renewal tracking", "Hail-season reminders"],
  },
  {
    slug: "grocery-tracker",
    name: "Grocery Price Tracker",
    tagline: "Compare prices across stores in your city.",
    description:
      "Compare grocery prices across stores in Alberta cities, with a filter for locally made products.",
    category: "money",
    status: "planned",
    icon: "cart",
    highlights: ["Store-by-store comparison", "Made in Alberta filter", "Price history"],
  },
  {
    slug: "winter-commute",
    name: "Winter Commute Planner",
    tagline: "Leave now or wait? A straight answer.",
    description:
      "Road conditions, chinook and blizzard forecasts and highway cameras rolled into one simple answer for Highway 2, the QE2 and mountain passes.",
    category: "daily-life",
    status: "planned",
    icon: "snow",
    highlights: ["Road conditions", "Chinook and blizzard alerts", "Highway cameras"],
  },
  {
    slug: "smoke-wildfire",
    name: "Smoke and Wildfire Dashboard",
    tagline: "Air quality and evacuation alerts near you.",
    description:
      "Neighbourhood-level air quality and evacuation alerts, with a family check-in feature and a go-bag checklist.",
    category: "daily-life",
    status: "planned",
    icon: "smoke",
    highlights: ["Air quality by neighbourhood", "Evacuation alerts", "Go-bag checklist"],
  },
  {
    slug: "healthcare-navigator",
    name: "Healthcare Navigator",
    tagline: "The fastest right place for care.",
    description:
      "Find the fastest care option for your problem: pharmacist, walk-in clinic, Health Link 811, urgent care or emergency, plus family doctors taking new patients.",
    category: "daily-life",
    status: "planned",
    icon: "health",
    highlights: ["Care options by symptom", "Wait times", "Doctors accepting patients"],
  },
  {
    slug: "rural-connect",
    name: "Rural Connect",
    tagline: "A hub for small-town and rural Alberta.",
    description:
      "Internet options, shared rides into the city, mobile services and local swap and sell boards for rural and small-town residents.",
    category: "daily-life",
    status: "planned",
    icon: "tower",
    highlights: ["Internet options", "Ride sharing", "Swap and sell boards"],
  },
  {
    slug: "renters-toolkit",
    name: "Renter's Toolkit",
    tagline: "Alberta tenancy rules, minus the legalese.",
    description:
      "Plain-language tenancy rules, a move-in and move-out photo log, rent increase notice checks and template letters.",
    category: "housing",
    status: "planned",
    icon: "key",
    highlights: ["Tenancy rules explained", "Photo log", "Template letters"],
  },
  {
    slug: "first-home",
    name: "First-Home Calculator",
    tagline: "True monthly costs, city by city.",
    description:
      "Compare the true monthly cost of a first home across Calgary, Edmonton, Red Deer, Lethbridge and smaller towns, including property tax, utilities and commute.",
    category: "housing",
    status: "planned",
    icon: "home",
    highlights: ["Property tax and utilities", "Commute costs", "City comparisons"],
  },
];

export function getTool(slug: string) {
  return tools.find((t) => t.slug === slug);
}
