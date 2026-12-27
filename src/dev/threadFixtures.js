import { useSearchParams } from "react-router-dom";

// Dev-only /break-ui fixtures for the Conversations tab (Send emails). Open
// /send_mail?threads=<state> and pick the Conversations tab: the thread list is
// swapped at SentEmailsCard's data boundary. Never shipped.

// Built on first use, inside a function: every caller is behind import.meta.env.DEV,
// so the production build drops the sample data with it.
const build = () => {
  const LONG_EMAIL = "bartholomew.fitzgerald@northwind-industries-holdings.co.uk";
  const LONG_SUBJECT =
    "Senior Product Design Engineer, Platform Infrastructure — Northwind Industries Holdings (Warsaw / Remote EU) — portfolio and references";

  const msg = (to, subject, extra = {}) => ({
    id: `dev-msg-${Math.random().toString(36).slice(2)}`,
    type: "initial",
    direction: "outgoing",
    from: "alex@demo.mailtracker.app",
    to: to ? [to] : [],
    subject,
    preview: "Hi, I'm writing to express my interest in the position…",
    sentAt: "2026-09-22T10:22:24.723Z",
    attachmentsMeta: [],
    opensCount: 0,
    ...extra,
  });

  const thread = (id, messages, extra = {}) => ({
    threadId: `dev-thread-${id}`,
    subject: messages[0]?.subject || "",
    lastActivityAt: "2026-09-22T10:22:24.723Z",
    totalClicks: 0,
    isReplied: false,
    messages,
    ...extra,
  });

  const WORST = [
    // Long company name from the domain, long address, long subject, huge counts.
    thread(
      "w1",
      [
        msg(LONG_EMAIL, LONG_SUBJECT),
        msg(LONG_EMAIL, LONG_SUBJECT, { type: "followup" }),
        msg(LONG_EMAIL, `Re: ${LONG_SUBJECT}`, { type: "reply", direction: "incoming" }),
      ],
      { totalClicks: 12_840, isReplied: true, replies: 1_284 },
    ),
    // Hiring-tool address: the subject becomes the name; an unbroken word in it.
    thread("w2", [
      msg(
        "no-reply@greenhouse.io",
        "Benachrichtigungseinstellungen­verwaltungsoberflächen­entwickler (m/w/d) — Bewerbung",
      ),
    ], { totalClicks: 1 }),
    // Personal mailbox with a one-letter local part, no subject, no preview.
    thread("w3", [msg("j@gmail.com", "", { preview: "" })]),
    // RTL and emoji.
    thread("w4", [msg("نور.الهدى@شركة.example", "مطور واجهات أمامية — طلب توظيف 👩🏽‍💻")]),
    // A long unbroken URL as the whole preview, no subject.
    thread("w5", [
      msg("talent@fintech.io", "", {
        preview:
          "https://northwind-industries-holdings.example.com/careers/requisitions/2026-SPDE-PLATFORM-INFRA-WARSAW-REMOTE-EU/apply",
      }),
    ]),
    // What an import with gaps leaves: no address, no date, no messages' fields.
    thread("w6", [{ id: "dev-msg-gap", type: "initial", direction: "outgoing" }], { lastActivityAt: null }),
    // No messages at all.
    thread("w7", [], { lastActivityAt: undefined }),
    // Many follow-ups.
    thread(
      "w8",
      [
        msg("hr@productcompany.com", "Frontend Engineer"),
        ...Array.from({ length: 12 }, () => msg("hr@productcompany.com", "Following up", { type: "followup" })),
      ],
      { totalClicks: 3 },
    ),
  ];

  const HUGE = Array.from({ length: 1284 }, (_, i) =>
    thread(`h${i}`, [msg(`recruiter.${i + 1}@company-${i + 1}.com`, `Application ${i + 1}: Frontend Engineer`)]),
  );

  const ONE = [thread("one", [msg("jo@x.io", "Hi", { preview: "Hi" })], { totalClicks: 1, replies: 1, isReplied: true })];

  return { worst: WORST, one: ONE, empty: [], huge: HUGE };
};
let built;
export const threadFixtures = () => (built ??= build());

export const THREAD_STATES = [
  ["demo", "Demo data"],
  ["worst", "Worst case"],
  ["one", "One"],
  ["empty", "Empty"],
  ["huge", "1,284"],
];

// Returns the fixture for ?threads=<state>, else the real list.
export const useDevThreads = (threads) => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return threads;
  return threadFixtures()[params.get("threads")] || threads;
};
