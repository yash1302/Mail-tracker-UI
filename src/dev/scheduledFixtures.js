import { useSearchParams } from "react-router-dom";

// Dev-only sample data for the Scheduled tab: demo mode has no scheduled
// emails. Open /send_mail?scheduled=<state> and pick the Scheduled tab; the
// list is swapped at the card's data boundary. Never shipped (the hook returns
// the real list outside dev).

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

export const SCHEDULED_FIXTURES = {
  sample: SAMPLE,
  one: [SAMPLE[0]],
  empty: [],
};

export const SCHEDULED_STATES = [
  ["demo", "Demo data"],
  ["sample", "Sample"],
  ["one", "One"],
  ["empty", "Empty"],
];

// Returns the fixture for ?scheduled=<state>, else the real list.
export const useDevScheduled = (emails) => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return emails;
  return SCHEDULED_FIXTURES[params.get("scheduled")] || emails;
};
