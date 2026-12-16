/**
 * Bill Optimizer rate data.
 *
 * Sources (checked RATES_CHECKED):
 * - Default rates: Utilities Consumer Advocate (UCA) default rates page.
 * - Market range for 12-month fixed offers: BillRobin Alberta comparison,
 *   prices dated October 26, 2026 (retailers not named in the source).
 *
 * All prices are the energy charge only. Delivery, riders and taxes are set
 * by your distribution utility and are the same whichever retailer you pick.
 */

export const RATES_CHECKED = "2026-12-16";
export const UCA_DEFAULT_RATES_URL = "https://ucahelps.alberta.ca/utility-choices/current-rates-and-pricing/default-rates/";
export const UCA_COMPARISON_URL = "https://ucahelps.alberta.ca/cost-comparison-tool/";
export const MARKET_SOURCE_URL = "https://billrobin.com/ca/en/alberta/energy/compare-electricity-gas-plans";

export type ElectricArea = "epcor" | "enmax" | "fortis" | "atco";
export type GasArea = "atco" | "apex";

export const electricAreas: Record<
  ElectricArea,
  { label: string; region: string; rolr2026: number; rolr2027: number }
> = {
  epcor: { label: "EPCOR", region: "Edmonton", rolr2026: 12.01, rolr2027: 10.81 },
  enmax: { label: "ENMAX", region: "Calgary", rolr2026: 12.06, rolr2027: 10.85 },
  fortis: { label: "FortisAlberta", region: "Most of southern and central Alberta outside Calgary", rolr2026: 12.01, rolr2027: 10.81 },
  atco: { label: "ATCO Electric", region: "Northern and east-central Alberta", rolr2026: 12.02, rolr2027: 10.82 },
};

/** Monthly default natural gas rates for 2026, $/GJ, January to December. */
export const gasAreas: Record<GasArea, { label: string; region: string; monthly2026: number[] }> = {
  atco: {
    label: "ATCO Gas",
    region: "Most of Alberta, including Calgary and Edmonton",
    monthly2026: [3.331, 2.422, 1.784, 1.874, 0.936, 2.076, 1.595, 1.729, 1.124, 1.458, 1.893, 1.823],
  },
  apex: {
    label: "Apex Utilities (formerly AltaGas)",
    region: "Parts of central and northern Alberta",
    monthly2026: [3.419, 2.25, 1.751, 1.535, 0.93, 2.412, 1.814, 2.021, 1.432, 1.602, 1.993, 1.904],
  },
};

/** Share of a typical Alberta home's yearly gas use in each month (heating-heavy). */
const GAS_PROFILE = [0.16, 0.14, 0.12, 0.08, 0.05, 0.03, 0.025, 0.025, 0.04, 0.07, 0.11, 0.15];

export const marketRange = {
  electricity: { low: 5.55, high: 9.1, asOf: "October 26, 2026" },
  gas: { low: 2.88, high: 4.99, asOf: "October 26, 2026" },
};

/** Usage-weighted average of the 2026 default gas rates, $/GJ. */
export function gasDefaultAverage(area: GasArea) {
  const rates = gasAreas[area].monthly2026;
  const total = GAS_PROFILE.reduce((s, w) => s + w, 0);
  return rates.reduce((s, r, i) => s + r * GAS_PROFILE[i], 0) / total;
}

export type Plan = {
  kind: "default" | "fixed";
  /** ¢/kWh for electricity, $/GJ for gas. */
  rate: number;
  /** Monthly admin fee in dollars. Default-rate plans include an admin fee too, but it's usually similar. */
  adminFee: number;
  /** Contract end date, ISO yyyy-mm-dd. */
  endDate?: string;
};

export const electricCost = (kwhPerMonth: number, centsPerKwh: number, adminFee = 0) =>
  (kwhPerMonth * 12 * centsPerKwh) / 100 + adminFee * 12;

export const gasCost = (gjPerYear: number, dollarsPerGj: number, adminFee = 0) =>
  gjPerYear * dollarsPerGj + adminFee * 12;

export function daysUntil(iso: string, today = new Date()) {
  const end = new Date(`${iso}T00:00:00`);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

/** Build an .ics calendar reminder 30 days before a contract ends. */
export function renewalIcs(label: string, endIso: string) {
  const end = new Date(`${endIso}T09:00:00`);
  const remind = new Date(end.getTime() - 30 * 86_400_000);
  const fmt = (d: Date) => d.toISOString().slice(0, 10).replaceAll("-", "");
  const next = new Date(remind.getTime() + 86_400_000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Everyday Alberta//Bill Optimizer//EN",
    "BEGIN:VEVENT",
    `UID:${label.replace(/\W/g, "")}-${fmt(end)}@everyday-alberta`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${fmt(remind)}`,
    `DTEND;VALUE=DATE:${fmt(next)}`,
    `SUMMARY:${label} contract ends in 30 days. Compare rates.`,
    `DESCRIPTION:Your ${label.toLowerCase()} contract ends ${endIso}. If you do nothing\\, you may roll onto a new rate. Compare at everyday-alberta.vercel.app/tools/bill-optimizer`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
