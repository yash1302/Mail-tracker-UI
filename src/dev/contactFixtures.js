import { useSearchParams } from "react-router-dom";

// Dev-only sample contacts. Demo mode has no contacts (Contacts.jsx skips the
// fetch), so open /contacts?contacts=<state> to see the list: the fixture
// stands in for getContactsApi (search on email, name or company, pages of
// `limit`). Saving and deleting stay blocked by demo mode. Never shipped: the
// data is built inside functions and the hook returns null in production.

const DAY = 86_400_000;
const ago = (n) => (n === null ? null : new Date(Date.now() - n * DAY).toISOString());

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

const FIXTURES = {
  sample: () => SAMPLE.map(contact),
  one: () => [contact(SAMPLE[0], 0)],
  empty: () => [],
};
const cache = {};

export const CONTACT_STATES = [
  ["demo", "Demo data"],
  ["sample", "Sample"],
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
