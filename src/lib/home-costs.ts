/**
 * First-Home Calculator data and math.
 *
 * - 2026 residential property tax rates: Alberta Municipal Affairs 2026 tax
 *   rates file (via capitalresidence.ca compilation), checked DATA_CHECKED.
 * - Reference prices: November 2026 average sale prices for Calgary and
 *   Edmonton (housingportal.ca, from local board statistics) and October 2026
 *   for Medicine Hat (Medicine Hat Real Estate Board via AREA). Other places
 *   have no verified price, so the user enters one.
 * - Mortgage rules: federal rules in effect since December 15, 2024.
 */

export const DATA_CHECKED = "2026-12-16";

export type Place = {
  id: string;
  name: string;
  /** 2026 residential tax rate as a percent of assessed value. */
  taxRate: number;
  /** Verified reference prices, if we have them. */
  prices?: { all?: number; detached?: number; condo?: number; asOf: string };
};

export const places: Place[] = [
  { id: "calgary", name: "Calgary", taxRate: 0.665, prices: { all: 627318, detached: 794605, condo: 324209, asOf: "Nov 2026 average sale price" } },
  { id: "edmonton", name: "Edmonton", taxRate: 1.0364, prices: { all: 454229, detached: 546875, condo: 205946, asOf: "Nov 2026 average sale price" } },
  { id: "red-deer", name: "Red Deer", taxRate: 0.9729 },
  { id: "lethbridge", name: "Lethbridge", taxRate: 1.0502 },
  { id: "medicine-hat", name: "Medicine Hat", taxRate: 0.955, prices: { all: 429533, detached: 475935, condo: 262489, asOf: "Oct 2026 average sale price" } },
  { id: "grande-prairie", name: "Grande Prairie", taxRate: 1.2166 },
  { id: "airdrie", name: "Airdrie", taxRate: 0.6884 },
  { id: "okotoks", name: "Okotoks", taxRate: 0.681 },
  { id: "cochrane", name: "Cochrane", taxRate: 0.6573 },
  { id: "st-albert", name: "St. Albert", taxRate: 1.1198 },
  { id: "spruce-grove", name: "Spruce Grove", taxRate: 0.9144 },
  { id: "camrose", name: "Camrose", taxRate: 1.0872 },
  { id: "lacombe", name: "Lacombe (city)", taxRate: 1.0921 },
  { id: "brooks", name: "Brooks", taxRate: 1.115 },
  { id: "wood-buffalo", name: "Fort McMurray (Wood Buffalo)", taxRate: 0.5242 },
  { id: "canmore", name: "Canmore", taxRate: 0.5167 },
];

export const rates = {
  /** Lowest advertised 5-year fixed rates, Dec 15, 2026 (WOWA). */
  insured5yr: 4.26,
  uninsured5yr: 4.49,
  asOf: "December 15, 2026",
};

/** Minimum down payment under federal rules. */
export function minDown(price: number) {
  if (price >= 1_500_000) return price * 0.2;
  if (price <= 500_000) return price * 0.05;
  return 25_000 + (price - 500_000) * 0.1;
}

/** Mortgage default insurance premium as a share of the loan. */
export function insurancePremiumRate(downPct: number) {
  if (downPct >= 20) return 0;
  if (downPct >= 15) return 0.028;
  if (downPct >= 10) return 0.031;
  return 0.04;
}

/** Monthly payment with Canadian semi-annual compounding. */
export function monthlyPayment(principal: number, annualRatePct: number, years: number) {
  const r = Math.pow(1 + annualRatePct / 100 / 2, 1 / 6) - 1;
  const n = years * 12;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

export type Inputs = {
  price: number;
  down: number;
  ratePct: number;
  years: number;
  taxRatePct: number;
  condoFee: number;
  utilities: number;
  insurance: number;
  commuteKm: number;
  costPerKm: number;
};

export function monthlyCosts(i: Inputs) {
  const downPct = i.price > 0 ? (i.down / i.price) * 100 : 0;
  const premiumRate = insurancePremiumRate(downPct);
  const base = Math.max(0, i.price - i.down);
  const loan = base * (1 + premiumRate);
  const mortgage = monthlyPayment(loan, i.ratePct, i.years);
  const tax = (i.price * i.taxRatePct) / 100 / 12;
  const commute = i.commuteKm * 2 * 21 * i.costPerKm;
  const total = mortgage + tax + i.condoFee + i.utilities + i.insurance + commute;

  // Income to qualify: gross debt service at the stress-test rate, max 39%.
  const qualRate = Math.max(i.ratePct + 2, 5.25);
  const qualPayment = monthlyPayment(loan, qualRate, i.years);
  const heating = Math.min(i.utilities, 150);
  const gds = qualPayment + tax + heating + i.condoFee / 2;
  const incomeNeeded = (gds * 12) / 0.39;

  return {
    downPct,
    minDown: minDown(i.price),
    premium: base * premiumRate,
    loan,
    mortgage,
    tax,
    condo: i.condoFee,
    utilities: i.utilities,
    insurance: i.insurance,
    commute,
    total,
    incomeNeeded,
    insurable: i.price < 1_500_000,
  };
}
