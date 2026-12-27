import { useSearchParams } from "react-router-dom";

// Dev-only sample data for the Scheduled tab: demo mode has no scheduled
// emails. Open /send_mail?scheduled=<state> and pick the Scheduled tab; the
// list is swapped at the card's data boundary (worst/huge are /break-ui cases). Never shipped (the hook returns
// the real list outside dev).

// Built on first use, inside a function: every caller is behind import.meta.env.DEV,
// so the production build drops the sample data with it.
const build = () => {
  const HOUR = 3_600_000;
  const at = (hours) => new Date(Date.now() + hours * HOUR).toISOString();
  const BODY = "<p>Hi there,</p><p>I came across the opening on your careers page and would love to be considered. My portfolio and resume are attached.</p><p>Best,<br>Alex</p>";
  const file = (filename, i) => ({ _id: `dev-sched-att-${i}`, filename, mimeType: "application/pdf", size: 140_212, url: "#" });

  const email = (id, extra) => ({
    id: `dev-sched-${id}`,
    to: ["recruiter@techcompany.com"],
    cc: [],
    bcc: [],
    subject: "Application: Frontend Engineer",
    htmlBody: BODY,
    bodyPreview: "Hi there, I came across the opening on your careers page and would love to be considered…",
    attachments: [],
    scheduledAt: at(20),
    status: "Scheduled",
    results: [],
    ...extra,
  });

  const SAMPLE = [
    email(1, { attachments: [file("resume.pdf", 1)] }),
    email(2, {
      to: ["careers@startup.com", "hr@productcompany.com", "jobs@softwarecompany.com", "talent@fintech.io"],
      subject: "Full Stack Developer | React + Node.js",
      scheduledAt: at(46),
      attachments: [file("resume.pdf", 2), file("portfolio.pdf", 3)],
    }),
    email(3, { to: ["hiring@designstudio.com"], subject: "Product Designer role", status: "Processing", scheduledAt: at(-0.1) }),
    email(4, { to: ["hr@productcompany.com"], subject: "Following up: Frontend Engineer", status: "Sent", scheduledAt: at(-30), sentAt: at(-30) }),
    email(5, {
      to: ["jobs@softwarecompany.com", "careers@startup.com", "bad-address@nowhere.invalid"],
      subject: "Backend Engineer application",
      status: "PartiallySent",
      scheduledAt: at(-52),
      sentAt: at(-52),
      results: [
        { recipient: "jobs@softwarecompany.com", success: true },
        { recipient: "careers@startup.com", success: true },
        { recipient: "bad-address@nowhere.invalid", success: false },
      ],
    }),
    email(6, { to: ["talent@fintech.io"], subject: "React Native Developer", status: "Failed", scheduledAt: at(-75), lastError: "Gmail refused the message: daily sending limit reached" }),
    email(7, { to: ["people@agency.co"], subject: "UI Engineer (contract)", status: "Cancelled", scheduledAt: at(-100) }),
  ];

  // /break-ui: the realistic worst case, one failure per row.
  const LONG_EMAIL = "bartholomew.fitzgerald@northwind-industries-holdings.example.com";
  const LONG_SUBJECT =
    "Senior Product Design Engineer, Platform Infrastructure — Northwind Industries Holdings (Warsaw / Remote EU) — portfolio and references";
  const many = (n) =>
    Array.from({ length: n }, (_, i) => `recruiter.${i + 1}@company-${(i % 97) + 1}.example.com`);
  const WORST = [
    email("w1", {
      to: [LONG_EMAIL],
      subject: LONG_SUBJECT,
      attachments: [
        file("Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf", 11),
        file("Aleksandra_Wiśniewska-Kowalczyk_CV_2025_EN_final_FINAL_v3.docx", 12),
        file("a.pdf", 13),
        ...Array.from({ length: 9 }, (_, i) => file(`case_study_0${i + 1}_northwind_platform_redesign.pdf`, 20 + i)),
      ],
    }),
    email("w2", { to: many(1284), subject: "Benachrichtigungseinstellungen­verwaltungsoberflächen­entwickler (m/w/d)", scheduledAt: at(24 * 300) }),
    email("w3", { to: ["jo@x.io"], subject: "", htmlBody: "", bodyPreview: "", scheduledAt: at(2) }),
    email("w4", { to: [], subject: "مطور واجهات أمامية — طلب توظيف 👩🏽‍💻", scheduledAt: at(5) }),
    email("w5", {
      to: many(40),
      subject: "Backend Engineer application",
      status: "PartiallySent",
      scheduledAt: at(-52),
      sentAt: at(-52),
      results: [
        ...many(37).map((recipient) => ({ recipient, success: true })),
        { recipient: LONG_EMAIL, success: false },
        { recipient: "aleksandra.wisniewska-kowalczyk@sub.department.region.example.test", success: false },
        { recipient: "jo@x.io", skipped: true },
      ],
    }),
    email("w6", {
      to: [LONG_EMAIL],
      subject: LONG_SUBJECT,
      status: "Failed",
      scheduledAt: at(-24 * 400),
      lastError:
        "Gmail API error 403: Request had insufficient authentication scopes. https://developers.google.com/gmail/api/auth/scopes?hl=en#gmail_api_scopes_for_sending_and_reading",
    }),
    // Gaps an old record or a bad import leaves: no date, no list, no status.
    email("w7", { to: undefined, subject: "Following up", scheduledAt: undefined, status: "Processing" }),
    email("w8", { to: ["people@agency.co"], subject: "UI Engineer (contract)", status: "Cancelled", scheduledAt: "not-a-date" }),
  ];

  const HUGE = Array.from({ length: 1284 }, (_, i) =>
    email(`h${i}`, {
      to: [`recruiter.${i + 1}@company-${i + 1}.example.com`],
      subject: `Application ${i + 1}: Frontend Engineer`,
      scheduledAt: at(1 + i),
    }),
  );

  return {
    sample: SAMPLE,
    worst: WORST,
    one: [SAMPLE[0]],
    empty: [],
    huge: HUGE,
  };
};
let built;
export const scheduledFixtures = () => (built ??= build());

export const SCHEDULED_STATES = [
  ["demo", "Demo data"],
  ["sample", "Sample"],
  ["worst", "Worst case"],
  ["one", "One"],
  ["empty", "Empty"],
  ["huge", "1,284"],
];

// Returns the fixture for ?scheduled=<state>, else the real list.
export const useDevScheduled = (emails) => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return emails;
  return scheduledFixtures()[params.get("scheduled")] || emails;
};
