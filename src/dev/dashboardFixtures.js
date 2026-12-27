import { useSearchParams } from "react-router-dom";
import { threadFixtures } from "./threadFixtures.js";

// Dev-only /break-ui fixtures for the Dashboard. Open /dashboard?dash=<state>:
// the numbers, the follow-up queue and Recent outreach are swapped at their
// data boundaries, and the add-on banner is shown (demo accounts never show it).
// Never shipped.

// Built on first use, inside a function: every caller is behind import.meta.env.DEV,
// so the production build drops the sample data with it.
const build = () => {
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

  const KPI = (values) => ({
    totalSent: 0,
    totalReplied: 0,
    replyRate: 0,
    totalClicked: 0,
    clickRate: 0,
    interestedLeads: 0,
    noResponse: 0,
    uniqueFollowedUp: 0,
    followupNeeded: 0,
    totalDrafts: 0,
    ...values,
  });

  const WORST_LEADS = [
    // Long company from the domain, long subject, more than a year old.
    lead("w1", LONG_EMAIL, LONG_SUBJECT, { daysSince: 412 }),
    // Hiring-tool address: the subject becomes the title; an unbroken word in it.
    lead(
      "w2",
      "no-reply@greenhouse.io",
      "Benachrichtigungseinstellungenverwaltungsoberflächenentwickler (m/w/d) — Bewerbung",
      { daysSince: 14 },
    ),
    // An import with gaps: no address at all (third, so phones show it).
    lead("w5", null, "Frontend Engineer", { daysSince: 7 }),
    // RTL and emoji.
    lead("w4", "نور.الهدى@شركة.example", "مطور واجهات أمامية — طلب توظيف 👩🏽‍💻", { daysSince: 10 }),
    // Personal mailbox, one-letter name, no subject, broken date.
    lead("w3", "j@gmail.com", "", { sentAt: null }),
  ];

  const huge = (n) =>
    Array.from({ length: n }, (_, i) =>
      lead(`h${i}`, `recruiter.${i + 1}@company-${i + 1}.com`, `Application ${i + 1}: Frontend Engineer`, {
        daysSince: 7 + (i % 30),
      }),
    );

  return {
    worst: {
      // Rates as a backend average would send them: unrounded, or missing.
      kpi: KPI({
        totalSent: 128_400,
        totalReplied: 12_840,
        replyRate: 9.999999999999998,
        totalClicked: 41_093,
        clickRate: null,
        interestedLeads: 28_253,
        noResponse: 115_560,
        uniqueFollowedUp: 1,
        followupNeeded: 99_999,
        totalDrafts: 1,
      }),
      leads: WORST_LEADS,
      emails: threadFixtures().worst,
    },
    one: {
      kpi: KPI({
        totalSent: 1,
        totalReplied: 1,
        replyRate: 100,
        totalClicked: 1,
        clickRate: 100,
        interestedLeads: 1,
        noResponse: 1,
        uniqueFollowedUp: 1,
        followupNeeded: 1,
        totalDrafts: 1,
      }),
      leads: [lead("one", "jo@x.io", "Hi", { daysSince: 7 })],
      emails: threadFixtures().one,
    },
    empty: { kpi: KPI({}), leads: [], emails: [] },
    huge: {
      kpi: KPI({
        totalSent: 12_840,
        totalReplied: 642,
        replyRate: 5,
        totalClicked: 3_210,
        clickRate: 25,
        interestedLeads: 2_568,
        noResponse: 12_198,
        uniqueFollowedUp: 4_100,
        followupNeeded: 1_284,
        totalDrafts: 1_284,
      }),
      // The queue keeps the first 5 it fetches, as the real fetch does.
      leads: huge(1_284).slice(0, 5),
      emails: threadFixtures().huge,
    },
    loading: { loading: true },
  };
};
let built;
const dashboardFixtures = () => (built ??= build());

export const DASHBOARD_STATES = [
  ["demo", "Demo data"],
  ["worst", "Worst case"],
  ["one", "One"],
  ["empty", "Empty"],
  ["huge", "1,284"],
  ["loading", "Loading"],
];

// The fixture for ?dash=<state> ({} for "demo", which only shows the add-on
// banner), or null when the param is absent or in a production build.
export const useDevDashboard = () => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return null;
  const state = params.get("dash");
  if (!state) return null;
  return dashboardFixtures()[state] || {};
};
