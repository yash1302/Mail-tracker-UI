// Prototype data and state for the phone Contacts layouts (dev only).
// Demo mode has no contacts, so this list stands in for getContactsApi.
// Saving and deleting change local state only; nothing calls the backend.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "react-toastify";
import useBackClose from "../../hooks/useBackClose.js";

export const PAGE_SIZE = 20;

const day = 86400000;
const ago = (n) => new Date(Date.now() - n * day).toISOString();

const SEED = [
  ["priya.sharma@stripe.com", "Priya", "Sharma", "Stripe", { role: "Frontend engineer", referral: "Ankit" }, 2],
  ["jane.doe.recruiting@northwind-industries.com", "Jane", "Doe", "Northwind Industries", { role: "Staff engineer", team: "Platform", location: "Remote", salary: "Open", referral: "Meetup" }, 5],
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

const seed = () =>
  SEED.map(([email, firstName, lastName, company, variables, days], i) => ({
    id: `proto-${i}`,
    email,
    firstName,
    lastName,
    company,
    variables,
    lastContactedAt: days === null ? null : ago(days),
  }));

export const fullName = (c) => [c.firstName, c.lastName].filter(Boolean).join(" ");

const haystack = (c) =>
  [c.email, c.firstName, c.lastName, c.company].filter(Boolean).join(" ").toLocaleLowerCase();

// Mirrors Contacts.jsx: server search on email, name or company, pages of 20.
export const useProtoContacts = () => {
  const [all, setAll] = useState(seed);
  const [search, setSearch] = useState("");
  const q = search.trim().toLocaleLowerCase();
  const matches = q ? all.filter((c) => haystack(c).includes(q)) : all;

  const save = (contact) => {
    setAll((list) =>
      contact.id
        ? list.map((c) => (c.id === contact.id ? { ...c, ...contact } : c))
        : [{ ...contact, id: `proto-new-${Date.now()}`, lastContactedAt: null }, ...list],
    );
    toast.success(contact.id ? "Contact updated" : "Contact created");
  };
  const remove = (contact) => {
    setAll((list) => list.filter((c) => c.id !== contact.id));
    toast.success("Contact deleted");
  };
  const importCsv = () => toast.info("Demo mode — importing contacts is simulated.");

  return { all, matches, total: all.length, search, setSearch, save, remove, importCsv };
};

export const daysAgoLabel = (iso) => {
  if (!iso) return "Never contacted";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / day);
  if (days <= 0) return "Contacted today";
  if (days === 1) return "Contacted yesterday";
  return `Contacted ${days} days ago`;
};

// One Back stack for the whole prototype. useBackClose keeps one history entry
// per open level and must be called by a single owner (two instances, or one
// closing while the next opens, pop each other's entries). The harness owns it
// (`useBackLayers`); each sheet, card, form or confirm registers a layer with
// `useLayer`, and Back closes the newest one.
const layers = [];
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

export const useLayer = (active, onBack) => {
  const ref = useRef(onBack);
  useLayoutEffect(() => {
    ref.current = onBack;
  });
  useEffect(() => {
    if (!active) return;
    const layer = () => ref.current();
    layers.push(layer);
    notify();
    return () => {
      layers.splice(layers.indexOf(layer), 1);
      notify();
    };
  }, [active]);
};

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useBackLayers = () => {
  const depth = useSyncExternalStore(subscribe, () => layers.length);
  useBackClose(depth, () => layers.at(-1)?.());
};
