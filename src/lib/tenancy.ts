/**
 * Alberta Residential Tenancies Act date rules, in plain functions.
 * Sources (checked RULES_CHECKED): alberta.ca/during-a-tenancy,
 * alberta.ca/ending-a-tenancy, alberta.ca/starting-a-tenancy,
 * alberta.ca/annual-security-deposit-interest-rate.
 */

export const RULES_CHECKED = "2026-12-16";

export type TenancyType = "monthly" | "weekly" | "other" | "fixed";

const DAY = 86_400_000;

export const parse = (iso: string) => new Date(`${iso}T12:00:00`);
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
export const diffDays = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);
export const fmt = (d: Date) => d.toLocaleDateString("en-CA", { weekday: "short", month: "long", day: "numeric", year: "numeric" });

/** Same day-of-month `months` later, clamped to the month's last day. */
export function addMonths(d: Date, months: number, dayOfMonth = d.getDate()) {
  const y = d.getFullYear();
  const m = d.getMonth() + months;
  const last = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(dayOfMonth, last), 12);
}

/** First rent day strictly after `served`, for a monthly tenancy whose rent is due on `rentDay`. */
function nextRentDay(served: Date, rentDay: number) {
  const thisMonth = addMonths(new Date(served.getFullYear(), served.getMonth(), 1, 12), 0, rentDay);
  return thisMonth > served ? thisMonth : addMonths(thisMonth, 1, rentDay);
}

export type Check = { ok: boolean; text: string };

export type RentIncreaseInput = {
  type: TenancyType;
  lastIncreaseOrStart: string;
  served: string;
  effective: string;
  /** Monthly: day of month rent is due. Weekly: day of week (0 = Sunday). */
  rentDay: number;
  inWriting: boolean;
};

export function earliestIncreaseDate(i: RentIncreaseInput) {
  const served = parse(i.served);
  let byNotice: Date;
  if (i.type === "monthly") {
    // 3 full tenancy months must pass after the notice is served.
    byNotice = addMonths(nextRentDay(served, i.rentDay), 3, i.rentDay);
  } else if (i.type === "weekly") {
    let first = addDays(served, 1);
    while (first.getDay() !== i.rentDay) first = addDays(first, 1);
    byNotice = addDays(first, 12 * 7);
  } else {
    byNotice = addDays(served, 90);
  }
  const by365 = addDays(parse(i.lastIncreaseOrStart), 365);
  return byNotice > by365 ? byNotice : by365;
}

export function checkRentIncrease(i: RentIncreaseInput): { valid: boolean; checks: Check[]; earliest?: Date } {
  if (i.type === "fixed") {
    return {
      valid: false,
      checks: [
        {
          ok: false,
          text: "Rent can't go up during a fixed-term lease. A new amount can only apply to a new agreement you both sign.",
        },
      ],
    };
  }
  const earliest = earliestIncreaseDate(i);
  const effective = parse(i.effective);
  const since = diffDays(parse(i.lastIncreaseOrStart), effective);
  const noticeLabel =
    i.type === "monthly" ? "3 full tenancy months" : i.type === "weekly" ? "12 full tenancy weeks" : "90 days";

  const checks: Check[] = [
    {
      ok: i.inWriting,
      text: i.inWriting
        ? "The notice is in writing, dated and signed by the landlord."
        : "A rent increase notice must be in writing, dated and signed by the landlord. A verbal notice or text doesn't count.",
    },
    {
      ok: since >= 365,
      text:
        since >= 365
          ? `At least 365 days since the last increase or the start of your tenancy (${since} days).`
          : `Only ${since} days since the last increase or the start of your tenancy. The law requires at least 365.`,
    },
    {
      ok: effective >= earliest,
      text:
        effective >= earliest
          ? `Enough notice: at least ${noticeLabel} before the new rent starts.`
          : `Not enough notice. You need ${noticeLabel}. Based on your dates, the earliest the new rent can start is ${fmt(earliest)}.`,
    },
  ];
  return { valid: checks.every((c) => c.ok), checks, earliest };
}

/** Tenant notice to end a periodic tenancy. Returns the earliest end date. */
export function tenantEndDate(type: "monthly" | "weekly", served: string, rentDay: number) {
  const s = parse(served);
  if (type === "monthly") {
    // Notice must be given on or before the first day of a tenancy month; tenancy ends the day before the next rent day.
    const start = s.getDate() === rentDay ? s : nextRentDay(s, rentDay);
    return addDays(addMonths(start, 1, rentDay), -1);
  }
  let start = s;
  while (start.getDay() !== rentDay) start = addDays(start, 1);
  return addDays(start, 6);
}

export function depositDeadlines(moveOut: string) {
  const m = parse(moveOut);
  return { full: addDays(m, 10), final: addDays(m, 30) };
}

export const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
