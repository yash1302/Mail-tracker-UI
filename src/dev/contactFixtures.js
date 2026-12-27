import { useSearchParams } from "react-router-dom";

// Dev-only sample contacts. Demo mode has no contacts (Contacts.jsx skips the
// fetch), so open /contacts?contacts=<state> to see the list: the fixture
// stands in for getContactsApi (search on email, name or company, pages of
// `limit`). Saving and deleting stay blocked by demo mode. Never shipped: the
// data is built inside functions and the hook returns null in production.

const DAY = 86_400_000;
const ago = (n) =>
  n === null || typeof n === "string" ? n : new Date(Date.now() - n * DAY).toISOString();

const SAMPLE = [
  ["priya.sharma@stripe.com", "Priya", "Sharma", "Stripe", { role: "Frontend engineer", referral: "Ankit" }, 2],
  [
    "jane.doe.recruiting@northwind-industries.com",
    "Jane",
    "Doe",
    "Northwind Industries",
    { role: "Staff engineer", team: "Platform", location: "Remote", salary: "Open", referral: "Meetup" },
    5,
  ],
  ["careers@figma.com", "", "", "Figma", {}, null],
  ["m.chen@linear.app", "Michael", "Chen", "Linear", { role: "Product engineer" }, 9],
  ["talent@vercel.com", "Sara", "Lindqvist", "Vercel", { role: "DX engineer", source: "LinkedIn" }, 14],
  ["no-reply@greenhouse.io", "", "", "", {}, 21],
  ["arjun.mehta@razorpay.com", "Arjun", "Mehta", "Razorpay", { role: "SDE II" }, 3],
  ["نور.الهدى@شركة.example", "نور", "الهدى", "شركة المستقبل", { role: "مهندس" }, 30],
  ["hr@zepto.co", "", "", "Zepto", {}, null],
  ["olivia.brown@shopify.com", "Olivia", "Brown", "Shopify", { role: "Senior frontend developer", team: "Checkout" }, 40],
  ["k.nakamura@mercari.jp", "Kenji", "Nakamura", "Mercari", {}, 1],
  ["recruiting@notion.so", "Emma", "Wilson", "Notion", { role: "Software engineer, web" }, 6],
  ["dev.hiring@atlassian.com", "", "", "Atlassian", { role: "Frontend" }, null],
  ["lucas.martin@datadoghq.com", "Lucas", "Martin", "Datadog", { role: "UI engineer" }, 12],
  ["a.okafor@flutterwave.com", "Adaeze", "Okafor", "Flutterwave", {}, 18],
  ["sofia.rossi@canva.com", "Sofia", "Rossi", "Canva", { role: "Design engineer", portfolio: "sofiarossi.design" }, 25],
  ["people@postman.com", "Rahul", "Verma", "Postman", { role: "SDE" }, null],
  ["hannah.schmidt@n26.com", "Hannah", "Schmidt", "N26", {}, 33],
  ["jobs@swiggy.in", "", "", "Swiggy", {}, 7],
  ["daniel.kim@airbnb.com", "Daniel", "Kim", "Airbnb", { role: "Frontend engineer", team: "Guest" }, 50],
  ["isabella.garcia@spotify.com", "Isabella", "Garcia", "Spotify", { role: "Web engineer" }, 4],
  ["t.ivanova@jetbrains.com", "Tatiana", "Ivanova", "JetBrains", {}, null],
  ["ben@tinyteam.dev", "Ben", "", "", {}, 11],
  ["amelia.clark@monzo.com", "Amelia", "Clark", "Monzo", { role: "Frontend engineer" }, 60],
];

const contact = ([email, firstName, lastName, company, variables, days], i) => ({
  id: `dev-contact-${i}`,
  email,
  firstName,
  lastName,
  company,
  variables,
  lastContactedAt: ago(days),
});

// /break-ui: the realistic worst case for every value the list and the card
// show, one failure per row near the top (what's on screen first), then the
// sample so the list has more than one page.
const WORST = [
  [
    "maria.fernandez-de-cordoba@northwind-industries-holdings.example.com",
    "María del Carmen Inmaculada Concepción",
    "Fernández de Córdoba y Figueroa-Rodríguez",
    "Northwind Industries Holdings International Logistics & Supply Chain Solutions (EMEA) GmbH & Co. KG",
    {
      role: "Senior Staff Frontend Engineer, Design Systems & Accessibility (Remote, EMEA)",
      referralSourceFromLinkedInRecruiterOutreachCampaign: "LinkedIn",
      notes:
        "Met at JSConf EU after her talk on design tokens. Interested in the platform team, not product. Prefers email over calls; out until the 14th. Mention the accessibility audit we shipped last quarter and the open-source token pipeline.",
      address: "Calle de Alcalá 123, 4º izq.\n28009 Madrid\nSpain",
      portfolio: "https://maria-fernandez.example.com/work/design-systems/case-studies/northwind-token-pipeline",
      team: "",
      years: "12",
      timezone: "Europe/Madrid",
      language: "es",
      salary: "Open",
      start: "Q2",
      visa: "No",
    },
    1,
  ],
  ["bartholomew.fitzgerald@northwind-industries-holdings.example.com", "", "", "", {}, 3],
  ["jo@example.org", "J", "", "", { role: "Intern" }, 0],
  ["fox@rocketship.example", "🦊", "", "🚀 Rocketship", {}, 2],
  // Imported from a sheet whose name cells hold only spaces.
  ["first.last+billing-notifications@sub.department.region.example.test", " ", "  ", " ", {}, null],
  ["han.dang@example.test", "Đặng Thị Ngọc", "Hân", "Công ty Cổ phần Thương mại Dịch vụ", { role: "Kỹ sư" }, 8],
  ["c.montgomery@example.com", "Christopher Alexander", "Montgomery III", "Montgomery & Sons", {}, 400],
  ["wang.xiaoming@example.cn", "王", "小明", "阿里巴巴", { role: "前端工程师" }, 15],
  ["somchai@example.co.th", "สมชาย", "ใจดี", "บริษัท ตัวอย่าง จำกัด", {}, 22],
  // Clock skew (last contacted "tomorrow") and an unparsable date.
  ["clock.skew@example.com", "Future", "Date", "Skew Ltd", {}, -1],
  ["bad.date@example.com", "Broken", "Date", "", {}, "not-a-date"],
  // Values a sheet import or the API can leave: empty, a number, null.
  ["odd.values@example.com", "Odd", "Values", "", { empty: "", count: 42, zero: 0, missing: null }, 5],
  ["Benachrichtigungseinstellungen@verwaltungsoberflaeche.example.de", "Benachrichtigungseinstellungsverwaltung", "", "", {}, 9],
];

const FIRST = ["Aarav", "Olivia", "Mateo", "Yuki", "Fatima", "Liam", "Chloé", "Kwame", "Ingrid", "Ravi", "Zoe", "Diego"];
const LAST = ["Sharma", "Nguyen", "García", "Tanaka", "Okafor", "Müller", "Rossi", "Kowalski", "Haddad", "Silva", "Brown"];
const COMPANIES = ["Stripe", "Linear", "Vercel", "Canva", "Razorpay", "Shopify", "", "Northwind Industries"];

// 1,284 contacts, the workspace size /break-ui tests against.
const huge = () =>
  Array.from({ length: 1284 }, (_, i) => {
    const first = FIRST[i % FIRST.length];
    const last = LAST[(i * 7) % LAST.length];
    const company = COMPANIES[i % COMPANIES.length];
    const domain = company ? `${company.toLowerCase().replace(/\s+/g, "-")}.example.com` : "example.org";
    return contact(
      [`${first}.${last}.${i}@${domain}`.toLowerCase(), i % 9 ? first : "", i % 9 ? last : "", company, i % 3 ? { role: "Engineer" } : {}, i % 5 ? i % 90 : null],
      i,
    );
  });

const FIXTURES = {
  sample: () => SAMPLE.map(contact),
  worst: () => [...WORST, ...SAMPLE].map(contact),
  huge,
  one: () => [contact(SAMPLE[0], 0)],
  empty: () => [],
};
const cache = {};

export const CONTACT_STATES = [
  ["demo", "Demo data"],
  ["sample", "Sample"],
  ["worst", "Worst case"],
  ["huge", "1,284"],
  ["one", "One"],
  ["empty", "Empty"],
  ["loading", "Loading"],
  ["error", "Error"],
];

// The ?contacts=<state> value, or null when absent, "demo", unknown, or in a
// production build.
export const useDevContactsState = () => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return null;
  const state = params.get("contacts");
  return state === "loading" || state === "error" || FIXTURES[state] ? state : null;
};

const haystack = (c) =>
  [c.email, c.firstName, c.lastName, c.company].filter(Boolean).join(" ").toLocaleLowerCase();

// Same shape as getContactsApi's result: { data: { items, total } }.
export const devContactsPage = async (state, { search = "", page = 1, limit = 20 }) => {
  await new Promise((resolve) => setTimeout(resolve, 250));
  if (state === "loading") return new Promise(() => {});
  if (state === "error") throw new Error("Network error: the contacts service didn't answer.");
  cache[state] ??= FIXTURES[state]();
  const q = search.trim().toLocaleLowerCase();
  const matches = q ? cache[state].filter((c) => haystack(c).includes(q)) : cache[state];
  return { data: { items: matches.slice((page - 1) * limit, page * limit), total: matches.length } };
};
