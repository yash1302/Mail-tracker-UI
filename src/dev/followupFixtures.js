import { useSearchParams } from "react-router-dom";

// Dev-only /break-ui fixtures for Follow-ups. Open /followups?queue=<state>: the
// queue is swapped where Followups.jsx sets it from the fetch (demo data has no
// stopped, completed or long rows). Never shipped.

const LONG_EMAIL = "bartholomew.fitzgerald@northwind-industries-holdings.co.uk";
const LONG_SUBJECT =
  "Senior Product Design Engineer, Platform Infrastructure — Northwind Industries Holdings (Warsaw / Remote EU)";

const lead = (id, to, subject, extra = {}) => ({
  followUpId: `dev-followup-${id}`,
  threadId: `dev-thread-${id}`,
  to: to ? [to] : [],
  cc: [],
  bcc: [],
  subject,
  htmlBody: "<p>Hi, I wanted to follow up on my application.</p>",
  opens: 0,
  sentAt: "2026-09-18T10:30:00.000Z",
  messageId: `dev-message-${id}`,
  followUpCount: 0,
  status: "Pending",
  ...extra,
});

// Mixed across rows, as real data is: each row breaks one thing. Built inside
// functions so the production build (where the hook returns early) drops them.
const worst = () => [
  // Long company from the domain, long subject, more than a year old.
  lead("w1", LONG_EMAIL, LONG_SUBJECT, { daysSince: 412, opens: 128_400 }),
  // Hiring-tool address: the subject becomes the title; an unbroken word in it.
  lead("w2", "no-reply@greenhouse.io", "Benachrichtigungseinstellungenverwaltungsoberflächenentwickler (m/w/d) — Bewerbung", {
    daysSince: 14,
  }),
  // An import with gaps: no address at all.
  lead("w3", null, "Frontend Engineer", { daysSince: 7 }),
  // Stopped because they replied, long address on a hiring tool's subdomain.
  lead("w4", "aleksandra.wisniewska-kowalczyk@talent.myworkdayjobs.com", "Staff Engineer — Design Systems", {
    status: "Stopped",
    stoppedReason: "REPLIED",
    daysSince: 30,
  }),
  // Stopped by hand, RTL and emoji.
  lead("w5", "نور.الهدى@شركة.example", "مطور واجهات أمامية — طلب توظيف 👩🏽‍💻", {
    status: "Stopped",
    stoppedReason: "MANUAL",
    daysSince: 10,
  }),
  // Stopped with no reason recorded, no subject.
  lead("w6", "talent@initech.co.uk", "", { status: "Stopped", daysSince: 9 }),
  // Completed: one-letter personal mailbox, broken date.
  lead("w7", "j@gmail.com", "Hi", { status: "Completed", sentAt: null }),
  // Completed, nothing at all but an id.
  lead("w8", null, "", { status: "Completed", sentAt: null }),
  // Sent "in the future" (clock skew) and a backend status the UI doesn't know.
  lead("w9", "hr@globex.com", "Backend Engineer", { sentAt: "2099-01-01T00:00:00.000Z", status: "Pending" }),
];

const STATUSES = ["Pending", "Pending", "Pending", "Stopped", "Completed"];
const huge = (n) =>
  Array.from({ length: n }, (_, i) =>
    lead(`h${i}`, `recruiter.${i + 1}@company-${i + 1}.com`, `Application ${i + 1}: Frontend Engineer`, {
      daysSince: 7 + (i % 30),
      status: STATUSES[i % STATUSES.length],
      stoppedReason: i % 2 ? "REPLIED" : "MANUAL",
    }),
  );

const FIXTURES = {
  worst,
  one: () => [lead("one", "jo@x.io", "Hi", { daysSince: 7, opens: 1 })],
  empty: () => [],
  huge: () => huge(1_284),
};
const cache = {};

export const FOLLOWUP_STATES = [
  ["demo", "Demo data"],
  ["worst", "Worst case"],
  ["one", "One"],
  ["empty", "Empty"],
  ["huge", "1,284"],
  ["loading", "Loading"],
];

// { queue } or { loading: true } for ?queue=<state>; null when the param is
// absent, "demo", or in a production build.
export const useDevFollowups = () => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return null;
  const state = params.get("queue");
  if (state === "loading") return { loading: true };
  if (!state || !FIXTURES[state]) return null;
  // Cached, so the queue keeps its identity across renders.
  cache[state] ??= FIXTURES[state]();
  return { queue: cache[state] };
};
