/**
 * Benefit Finder data.
 *
 * Every program links to its official source. Amounts and thresholds were
 * checked on LAST_CHECKED; rules here are deliberately generous ("you may
 * qualify") because the official program makes the final decision.
 */

export const LAST_CHECKED = "2026-12-16";

export type City = "calgary" | "edmonton" | "other";

export type Answers = {
  city: City;
  age: number;
  /** Upper bound of the household income band, in dollars. */
  income: number;
  partner: boolean;
  childrenUnder6: number;
  children6to17: number;
  renter: boolean;
  disability: boolean;
  student: boolean;
  privateDental: boolean;
  working: boolean;
};

export type Level = "Federal" | "Provincial" | "Municipal";

export type Timing =
  | { kind: "automatic" }
  | { kind: "ongoing" }
  | { kind: "deadline"; date: string; label: string }
  | { kind: "closed"; date: string; label: string };

export type Program = {
  id: string;
  name: string;
  level: Level;
  topic: "Family" | "Seniors" | "Disability" | "Health" | "Housing" | "Income" | "Recreation" | "Energy" | "Education";
  summary: string;
  amount?: string;
  timing: Timing;
  howToApply: string;
  url: string;
  /** "likely": your answers fit the main rules. "check": worth a look. null: hide. */
  match: (a: Answers) => "likely" | "check" | null;
};

const kids = (a: Answers) => a.childrenUnder6 + a.children6to17;

export const programs: Program[] = [
  // ---------- Federal ----------
  {
    id: "ccb",
    name: "Canada Child Benefit",
    level: "Federal",
    topic: "Family",
    summary: "Tax-free monthly payment for families raising children under 18. The less your family earns, the more you get.",
    amount: "Up to $8,157 a year per child under 6, and $6,883 per child aged 6 to 17 (July 2026 to June 2027)",
    timing: { kind: "ongoing" },
    howToApply: "Apply once through CRA My Account or when you register a birth, then file taxes every year.",
    url: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html",
    match: (a) => (kids(a) > 0 ? "likely" : null),
  },
  {
    id: "cgeb",
    name: "Canada Groceries and Essentials Benefit (formerly GST/HST credit)",
    level: "Federal",
    topic: "Income",
    summary: "Tax-free quarterly payment for people with low and modest incomes. It was renamed from the GST/HST credit in July 2026.",
    amount: "Up to $679 single, $890 for a couple, plus $234 per child under 19 (July 2026 to June 2027)",
    timing: { kind: "automatic" },
    howToApply: "File your taxes every year. Newcomers apply with Form RC151 in their first year.",
    url: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-groceries-essentials-benefit.html",
    match: (a) => (a.age >= 19 || kids(a) > 0 ? (a.income <= 50000 ? "likely" : a.income <= 75000 ? "check" : null) : null),
  },
  {
    id: "cwb",
    name: "Canada Workers Benefit",
    level: "Federal",
    topic: "Income",
    summary: "Refundable tax credit for lower-income workers, with part paid in advance during the year.",
    timing: { kind: "automatic" },
    howToApply: "Claim it on your tax return. CRA works out the amount.",
    url: "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-workers-benefit.html",
    match: (a) => (a.working && a.age >= 19 && a.income <= 40000 ? "likely" : a.working && a.income <= 50000 ? "check" : null),
  },
  {
    id: "cdcp",
    name: "Canadian Dental Care Plan",
    level: "Federal",
    topic: "Health",
    summary: "Helps pay for dental care if you don't have dental insurance and your family income is under $90,000.",
    amount: "No co-pay under $70,000 family income. 40% co-pay from $70,000 to $79,999. 60% from $80,000 to $89,999.",
    timing: { kind: "ongoing" },
    howToApply: "Apply online with Service Canada. You need to have filed last year's taxes.",
    url: "https://www.canada.ca/en/services/benefits/dental/dental-care-plan/qualify.html",
    match: (a) => (!a.privateDental && a.income <= 90000 ? "likely" : null),
  },
  {
    id: "oas",
    name: "Old Age Security pension",
    level: "Federal",
    topic: "Seniors",
    summary: "Monthly pension for people 65 and older who have lived in Canada at least 10 years since turning 18.",
    amount: "Up to $751.97 a month at 65 to 74, and $827.17 at 75 and older (July to September 2026)",
    timing: { kind: "ongoing" },
    howToApply: "Many people are enrolled automatically. If you get no letter the month after you turn 64, apply with Service Canada.",
    url: "https://www.canada.ca/en/services/benefits/publicpensions/old-age-security.html",
    match: (a) => (a.age >= 65 ? "likely" : a.age >= 64 ? "check" : null),
  },
  {
    id: "gis",
    name: "Guaranteed Income Supplement",
    level: "Federal",
    topic: "Seniors",
    summary: "Extra monthly payment on top of OAS for seniors with low income.",
    amount: "Up to $1,123.17 a month if single (July to September 2026)",
    timing: { kind: "ongoing" },
    howToApply: "Often automatic with OAS. Otherwise apply with Service Canada, and file taxes every year.",
    url: "https://www.canada.ca/en/services/benefits/publicpensions/old-age-security/guaranteed-income-supplement.html",
    match: (a) => (a.age >= 65 && a.income <= (a.partner ? 30000 : 20000) ? "likely" : a.age >= 65 && a.income <= 40000 ? "check" : null),
  },
  {
    id: "cpp",
    name: "Canada Pension Plan retirement pension",
    level: "Federal",
    topic: "Seniors",
    summary: "Monthly pension if you've worked and paid into CPP. You can start it any time from 60 to 70.",
    amount: "Up to $1,507.65 a month at 65 (2026 maximum)",
    timing: { kind: "ongoing" },
    howToApply: "Apply online through My Service Canada Account, which also shows your estimate.",
    url: "https://www.canada.ca/en/services/benefits/publicpensions/cpp.html",
    match: (a) => (a.age >= 60 ? "check" : null),
  },
  {
    id: "dtc",
    name: "Disability Tax Credit",
    level: "Federal",
    topic: "Disability",
    summary: "Lowers the income tax you pay, and unlocks other programs like the Canada Disability Benefit and RDSP grants.",
    timing: { kind: "ongoing" },
    howToApply: "A medical practitioner fills in Form T2201, then you submit it to CRA.",
    url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/segments/tax-credits-deductions-persons-disabilities/disability-tax-credit.html",
    match: (a) => (a.disability ? "likely" : null),
  },
  {
    id: "cdb",
    name: "Canada Disability Benefit",
    level: "Federal",
    topic: "Disability",
    summary: "Monthly tax-free payment for working-age adults approved for the Disability Tax Credit.",
    amount: "Up to $204.20 a month (July 2026 to June 2027)",
    timing: { kind: "ongoing" },
    howToApply: "Get the Disability Tax Credit first, then apply with Service Canada.",
    url: "https://www.canada.ca/en/services/benefits/disability/canada-disability-benefit.html",
    match: (a) => (a.disability && a.age >= 18 && a.age <= 64 ? "likely" : null),
  },
  {
    id: "csg",
    name: "Canada Student Grants and Loans",
    level: "Federal",
    topic: "Education",
    summary: "Grants you don't pay back, plus loans, for full- and part-time post-secondary students.",
    timing: { kind: "ongoing" },
    howToApply: "Apply once through Alberta Student Aid. It covers both federal and provincial help.",
    url: "https://studentaid.alberta.ca/",
    match: (a) => (a.student ? "likely" : null),
  },

  // ---------- Provincial ----------
  {
    id: "acfb",
    name: "Alberta Child and Family Benefit",
    level: "Provincial",
    topic: "Family",
    summary: "Tax-free payments for lower- and middle-income families with children under 18, paid four times a year.",
    amount: "Base amount up to $1,529 a year for the first child, plus a working-income top-up of up to $782 (July 2026 to June 2027)",
    timing: { kind: "automatic" },
    howToApply: "No separate application. File your taxes and register your children for the Canada Child Benefit.",
    url: "https://www.alberta.ca/alberta-child-and-family-benefit",
    match: (a) => (kids(a) > 0 && a.income <= 50000 ? "likely" : kids(a) > 0 && a.income <= 75000 ? "check" : null),
  },
  {
    id: "achb",
    name: "Alberta Child Health Benefit",
    level: "Provincial",
    topic: "Health",
    summary: "Free dental, prescriptions, eyeglasses and more for children in low-income households.",
    timing: { kind: "ongoing" },
    howToApply: "Apply online through Alberta.ca.",
    url: "https://www.alberta.ca/alberta-child-health-benefit",
    match: (a) => (kids(a) > 0 && a.income <= 40000 ? "likely" : kids(a) > 0 && a.income <= 50000 ? "check" : null),
  },
  {
    id: "childcare",
    name: "$15-a-day child care",
    level: "Provincial",
    topic: "Family",
    summary: "Licensed daycare in Alberta has a flat parent fee of $15 a day for children up to kindergarten age.",
    amount: "Flat $15 a day at participating licensed programs",
    timing: { kind: "automatic" },
    howToApply: "Applied by your licensed child care provider. Ask yours to confirm.",
    url: "https://www.alberta.ca/childcare-fees",
    match: (a) => (a.childrenUnder6 > 0 ? "likely" : null),
  },
  {
    id: "ekcp",
    name: "Every Kid Can Play",
    level: "Provincial",
    topic: "Recreation",
    summary: "Helps lower-income families with the cost of kids' sports and recreation.",
    timing: { kind: "ongoing" },
    howToApply: "See Alberta.ca for the partner organizations taking applications.",
    url: "https://www.alberta.ca/every-kid-can-play-program",
    match: (a) => (kids(a) > 0 && a.income <= 60000 ? "check" : null),
  },
  {
    id: "asb",
    name: "Alberta Seniors Benefit",
    level: "Provincial",
    topic: "Seniors",
    summary: "Monthly payment for low-income seniors who get OAS. It also unlocks dental and optical help.",
    timing: { kind: "ongoing" },
    howToApply: "Apply up to 6 months before you turn 65, through Alberta.ca.",
    url: "https://www.alberta.ca/alberta-seniors-benefit",
    match: (a) => (a.age >= 65 && a.income <= 40000 ? "likely" : a.age >= 64 && a.income <= 60000 ? "check" : null),
  },
  {
    id: "seniors-discount",
    name: "Seniors' registry and camping discounts",
    level: "Provincial",
    topic: "Seniors",
    summary: "25% off personal registry services (like licence renewals) and at select provincial campgrounds when you're 65 or older.",
    amount: "25% off",
    timing: { kind: "automatic" },
    howToApply: "Show proof of age at the registry office or when booking.",
    url: "https://www.alberta.ca/seniors-discount",
    match: (a) => (a.age >= 65 ? "likely" : null),
  },
  {
    id: "aish",
    name: "AISH or Alberta Disability Assistance Program (ADAP)",
    level: "Provincial",
    topic: "Disability",
    summary: "Financial and health benefits for adults with a disability. ADAP, which started July 1, 2026, supports people with disabilities who can work.",
    timing: { kind: "ongoing" },
    howToApply: "Apply through Alberta.ca. A medical report is needed.",
    url: "https://www.alberta.ca/alberta-disability-assistance-program",
    match: (a) => (a.disability && a.age >= 18 && a.age <= 64 ? "check" : null),
  },
  {
    id: "aadl",
    name: "Alberta Aids to Daily Living",
    level: "Provincial",
    topic: "Disability",
    summary: "Helps pay for basic medical equipment and supplies for people with a long-term disability or illness.",
    timing: { kind: "ongoing" },
    howToApply: "Start with a health professional who can assess your needs.",
    url: "https://www.alberta.ca/alberta-aids-to-daily-living",
    match: (a) => (a.disability ? "check" : null),
  },
  {
    id: "ramp",
    name: "Residential Access Modification Program (RAMP)",
    level: "Provincial",
    topic: "Disability",
    summary: "Grants for lower-income Albertans with mobility challenges to make their home accessible.",
    timing: { kind: "ongoing" },
    howToApply: "Apply through Alberta.ca.",
    url: "https://www.alberta.ca/residential-access-modification-program",
    match: (a) => (a.disability && a.income <= 60000 ? "check" : null),
  },
  {
    id: "rent",
    name: "Rent Supplement / Temporary Rent Assistance Benefit",
    level: "Provincial",
    topic: "Housing",
    summary: "Monthly help with rent for low-income households and people between jobs.",
    timing: { kind: "ongoing" },
    howToApply: "Apply through your local housing management body. Wait lists are common.",
    url: "https://www.alberta.ca/rent-assistance",
    match: (a) => (a.renter && a.income <= 40000 ? "likely" : a.renter && a.income <= 50000 ? "check" : null),
  },
  {
    id: "income-support",
    name: "Alberta Income Support",
    level: "Provincial",
    topic: "Income",
    summary: "Help with food, clothing and shelter if you can't cover the basics.",
    timing: { kind: "ongoing" },
    howToApply: "Apply online through Alberta.ca or at an Alberta Supports centre.",
    url: "https://www.alberta.ca/alberta-income-support",
    match: (a) => (a.income <= 20000 && a.age >= 18 ? "check" : null),
  },
  {
    id: "adult-health",
    name: "Alberta Adult Health Benefit",
    level: "Provincial",
    topic: "Health",
    summary: "Health coverage for low-income Albertans who are pregnant or have high ongoing prescription needs.",
    timing: { kind: "ongoing" },
    howToApply: "Apply through Alberta.ca.",
    url: "https://www.alberta.ca/alberta-adult-health-benefit",
    match: (a) => (a.income <= 30000 && a.age >= 18 ? "check" : null),
  },
  {
    id: "student-aid",
    name: "Alberta Student Aid and scholarships",
    level: "Provincial",
    topic: "Education",
    summary: "Provincial loans, grants and scholarships for post-secondary students, with a 12-month grace period before repayment.",
    timing: { kind: "ongoing" },
    howToApply: "Apply through Alberta Student Aid.",
    url: "https://studentaid.alberta.ca/scholarships/?c=all",
    match: (a) => (a.student ? "likely" : null),
  },
  {
    id: "gas-rebate",
    name: "Natural Gas Rebate Program",
    level: "Provincial",
    topic: "Energy",
    summary: "An automatic credit on your gas bill when the regulated natural gas price goes above $6.50 per GJ.",
    timing: { kind: "automatic" },
    howToApply: "Nothing to do. It shows up on your bill when it applies.",
    url: "https://www.alberta.ca/natural-gas-rebate-program",
    match: () => "likely",
  },
  {
    id: "fuel-tax",
    name: "Fuel tax relief",
    level: "Provincial",
    topic: "Energy",
    summary: "Alberta's 13¢ per litre fuel tax on gasoline and diesel is paused until the end of 2026.",
    amount: "13¢ per litre",
    timing: { kind: "deadline", date: "2026-12-31", label: "Ends December 31, 2026" },
    howToApply: "Nothing to do. It's taken off at the pump.",
    url: "https://www.alberta.ca/about-fuel-tax",
    match: () => "likely",
  },
  {
    id: "energy-rebate",
    name: "Alberta Energy Rebate",
    level: "Provincial",
    topic: "Energy",
    summary: "One-time $100 payment for adults with household income of $225,000 or less who filed 2025 taxes.",
    amount: "$100, one time",
    timing: { kind: "closed", date: "2026-10-31", label: "Closed October 31, 2026" },
    howToApply: "Applications are closed. Payments for approved applications ended November 30, 2026.",
    url: "https://www.alberta.ca/alberta-energy-rebate",
    match: (a) => (a.age >= 18 && a.income <= 225000 ? "likely" : null),
  },

  // ---------- Municipal ----------
  {
    id: "fair-entry",
    name: "Calgary Fair Entry",
    level: "Municipal",
    topic: "Recreation",
    summary: "One application that lowers the cost of City of Calgary services for lower-income residents, including transit passes, recreation and property tax help.",
    timing: { kind: "ongoing" },
    howToApply: "Apply online at fairentry.calgary.ca at any time, or in person. One application per household.",
    url: "https://www.calgary.ca/social-services/low-income/fair-entry-subsidy/programs.html",
    match: (a) => (a.city === "calgary" && a.income <= 50000 ? "likely" : a.city === "calgary" && a.income <= 60000 ? "check" : null),
  },
  {
    id: "leisure-access",
    name: "Edmonton Leisure Access and Ride Transit",
    level: "Municipal",
    topic: "Recreation",
    summary: "Free admission to City rec centres, 75% off registered programs, and a low-cost transit pass for lower-income Edmontonians.",
    timing: { kind: "ongoing" },
    howToApply: "Mail or drop off the Leisure Access and Ride Transit form with your Notice of Assessment. Email isn't accepted.",
    url: "https://www.edmonton.ca/programs_services/leisure-access-program",
    match: (a) => (a.city === "edmonton" && a.income <= 50000 ? "likely" : a.city === "edmonton" && a.income <= 60000 ? "check" : null),
  },
];

export const incomeBands = [
  { value: 20000, label: "Under $20,000" },
  { value: 30000, label: "$20,000 to $30,000" },
  { value: 40000, label: "$30,000 to $40,000" },
  { value: 50000, label: "$40,000 to $50,000" },
  { value: 60000, label: "$50,000 to $60,000" },
  { value: 75000, label: "$60,000 to $75,000" },
  { value: 90000, label: "$75,000 to $90,000" },
  { value: 150000, label: "$90,000 to $150,000" },
  { value: 225000, label: "$150,000 to $225,000" },
  { value: 1000000, label: "Over $225,000" },
];

export type Result = { program: Program; fit: "likely" | "check" };

export function findBenefits(a: Answers) {
  const results: Result[] = [];
  for (const p of programs) {
    const fit = p.match(a);
    if (fit) results.push({ program: p, fit });
  }
  const order = (r: Result) =>
    r.program.timing.kind === "deadline" ? 0 : r.fit === "likely" ? (r.program.timing.kind === "automatic" ? 2 : 1) : 3;
  const open = results.filter((r) => r.program.timing.kind !== "closed").sort((x, y) => order(x) - order(y));
  const closed = results.filter((r) => r.program.timing.kind === "closed");
  return { open, closed };
}
