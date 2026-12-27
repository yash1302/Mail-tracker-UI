import { useSearchParams } from "react-router-dom";

// Dev-only /break-ui fixtures for the demo tour on Dashboard. Open
// /dashboard?tour=<state> after clearing `mailtracker-demo-walkthrough-seen`
// from sessionStorage. They replace the tour's steps, the same boundary the
// real steps come through. Combine with ?dash=empty for a Dashboard with no
// rows. Never shipped.
//   worst    the steps as Chrome's page translation renders them in German
//            (long words, long sentences), one without a description
//   one      a single step ("01 / 01", Got it straight away)
//   missing  the middle step points at a section that isn't on the page
//            (the add-on banner, which demo accounts never show)
//   many     7 steps, 4 of them pointing at nothing
//   none     no steps at all

const STEP = {
  analytics: {
    key: "analytics",
    title: "Ihre Analysen zur Kontaktaufnahme",
    desc: "Sehen Sie gesendete Bewerbungen, erfasste Antwortquote und Klickrate. Die Zahlen werden beim Senden automatisch aktualisiert.",
  },
  followups: {
    key: "followups",
    title: "Warteschlange für automatische Nachfassaktionen",
    desc: "Nach 7 Tagen keine Antwort erfasst? Dann landet sie hier automatisch. Ein Tippen sendet die Nachfassnachricht.",
  },
  outreach: {
    key: "outreach",
    title: "Letzte Kontaktaufnahmen",
  },
};

const ghost = (key, title) => ({ key, title, desc: "Points at a section that isn't on this page." });

const FIXTURES = {
  worst: [STEP.analytics, STEP.followups, STEP.outreach],
  one: [{ key: "analytics", title: "Your outreach analytics", desc: "Sent, replies and clicks." }],
  missing: [
    STEP.analytics,
    ghost("addon", "Install the Gmail add-on"),
    { key: "outreach", title: "Recent outreach", desc: "Every application you've sent." },
  ],
  many: [
    STEP.analytics,
    ghost("addon", "Install the Gmail add-on"),
    STEP.followups,
    ghost("drafts", "Drafts"),
    ghost("contacts", "Contacts"),
    ghost("settings", "Settings"),
    STEP.outreach,
  ],
  none: [],
};

export const TOUR_STATES = [
  ["demo", "Demo"],
  ["worst", "Worst case"],
  ["one", "One"],
  ["missing", "Missing target"],
  ["many", "7 steps"],
  ["none", "None"],
];

// The steps for ?tour=<state>, or null for the real ones (no param, "demo",
// or a production build).
export const useDevTourSteps = () => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return null;
  return FIXTURES[params.get("tour")] ?? null;
};
