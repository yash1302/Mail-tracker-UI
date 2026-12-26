// Dev-only worst-case data for the follow-up row (see useDemoFollowups).
// Exported as functions so a production build drops this module entirely.
// Every value is something a real applicant could produce. Domains use .test
// so nothing here points at a real inbox.

const base = (i, overrides) => ({
  followUpId: `worst-${i}`,
  threadId: `worst-thread-${i}`,
  cc: [],
  bcc: [],
  htmlBody: "<p>Hi, following up on my application.</p>",
  messageId: `worst-message-${i}`,
  followUpCount: 0,
  status: "Pending",
  ...overrides,
});

export const worstFollowups = () => [
  // Long hyphenated domain + long subject + 4-digit opens + 3-digit age
  base(1, {
    to: ["bartholomew.fitzgerald@northwind-industries-holdings.test"],
    subject:
      "Application: Senior Product Design Engineer, Platform Infrastructure (Req #R-2025-004812) — referred by Aleksandra Wiśniewska-Kowalczyk",
    opens: 1284,
    daysSince: 143,
    sentAt: "2026-08-05T09:12:00.000Z",
  }),
  // Recruiter writing from a personal mailbox: no company in the domain
  base(2, {
    to: ["aleksandra.wisniewska-kowalczyk@gmail.test"],
    subject: "Frontend Engineer — portfolio and CV attached",
    opens: 1,
    daysSince: 7,
    sentAt: "2026-12-19T16:40:00.000Z",
  }),
  // Applicant-tracking system address: the domain is the vendor, not the employer
  base(3, {
    to: ["talent+frontend-2026@hire.lever.test"],
    subject: "Frontend Developer (React) — Umbrella Corporation",
    opens: 0,
    daysSince: 9,
    sentAt: "2026-12-17T08:00:00.000Z",
  }),
  // Shortest realistic address, no subject, no open count, age from sentAt only
  base(4, {
    to: ["jo@ab.test"],
    subject: "",
    opens: null,
    daysSince: undefined,
    sentAt: "2026-12-15T11:00:00.000Z",
  }),
  // Deep subdomain
  base(5, {
    to: ["ops@careers.emea.globex.test"],
    subject: "Bewerbung als Softwareentwicklerin (m/w/d) – Benachrichtigungseinstellungen-Team",
    opens: 2,
    daysSince: 11,
    sentAt: "2026-12-15T07:30:00.000Z",
  }),
  // Same company as row 1, different role: the subject is the only difference
  base(6, {
    to: ["recruiting@northwind-industries-holdings.test"],
    subject: "Application: Staff Frontend Engineer, Design Systems",
    opens: 3,
    daysSince: 12,
    sentAt: "2026-12-14T10:00:00.000Z",
  }),
  // Stacked diacritics in the subject, stopped after a reply
  base(7, {
    to: ["tuyendung@congty-phanmem.test"],
    subject: "Ứng tuyển vị trí Kỹ sư Frontend — Đặng Thị Ngọc Hân",
    opens: 5,
    daysSince: 21,
    sentAt: "2026-12-05T10:00:00.000Z",
    status: "Stopped",
    stoppedReason: "REPLIED",
  }),
  // Characters that must render literally
  base(8, {
    to: ["r&d-hiring@acme.test"],
    subject: 'R&D Engineer — "Platform" team <Bangalore / Remote>',
    opens: 6,
    daysSince: 30,
    sentAt: "2026-11-26T10:00:00.000Z",
    status: "Completed",
  }),
  // Broken timestamp from the backend
  base(9, {
    to: ["hr@initech.test"],
    subject: "Backend Developer | Node.js",
    opens: 2,
    daysSince: undefined,
    sentAt: "1970-01-01T00:00:00.000Z",
  }),
];

export const oneFollowup = () => [
  base(1, {
    to: ["dana@initech.test"],
    subject: "Frontend Developer",
    opens: 1,
    daysSince: 1,
    sentAt: "2026-12-25T10:00:00.000Z",
  }),
];

const COMPANIES = ["initech", "globex", "acme", "umbrella", "hooli", "stark-industries", "wayne-enterprises", "soylent"];

export const hugeFollowups = () =>
  Array.from({ length: 1000 }, (_, i) =>
  base(1000 + i, {
    to: [`recruiter${i}@${COMPANIES[i % COMPANIES.length]}.test`],
    subject: `Application for Software Engineer ${i + 1}`,
    opens: i % 7,
    daysSince: 7 + (i % 40),
    sentAt: new Date(Date.UTC(2026, 10, 1 + (i % 40))).toISOString(),
  }),
);
