// Dev-only fixtures for every screen behind MainLayout (see useFixture and
// DataToggle). Exported as one builder so a production build drops this module.
//
// Every value is something a real job seeker, recruiter or API response could
// produce. Shapes match what the API returns, not the hand-written demo data:
// previews are made with the backend's own stripHtml (common/utils.js), which
// removes tags without adding spaces. Domains use .test so nothing here points
// at a real inbox.

import { hugeFollowups, oneFollowup, worstFollowups } from "./followupFixtures.js";

const ME = "aleksandra.wisniewska-kowalczyk.careers@gmail.test";

// Same as Mail-tracker-API common/utils.js stripHtml.
const stripHtml = (html) =>
  (html || "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .trim();

const preview = (html) => stripHtml(html).slice(0, 200);

// ---------------------------------------------------------------- threads

const LONG_URL =
  "https://careers.northwind-industries-holdings.test/jobs/R-2025-004812/senior-product-design-engineer-platform-infrastructure/apply?utm_source=linkedin&utm_medium=referral&utm_campaign=q4-hiring";

// TipTap output: paragraphs with no whitespace between them.
const APPLICATION_HTML =
  "<p>Hi Bartholomew,</p><p>I’m applying for the <strong>Senior Product Design Engineer, Platform Infrastructure</strong> role (Req #R-2025-004812). Aleksandra Wiśniewska-Kowalczyk referred me.</p><p>My portfolio: " +
  LONG_URL +
  "</p><p>Best,<br>Aleksandra</p>";

// Outlook reply: nested wrappers, an inline-styled bold span, a signature
// table, and an unbreakable link pasted as text.
const OUTLOOK_REPLY_HTML =
  '<div class="WordSection1"><div><p class="MsoNormal">Hi Aleksandra,</p><p class="MsoNormal">Thanks for applying. Could you complete the take-home before <span style="font-weight:700">Friday 9 January</span>? Details are here: ' +
  LONG_URL +
  '</p><p class="MsoNormal">Kind regards,</p><table><tr><td><p class="MsoNormal">Bartholomew Fitzgerald<br>Senior Talent Acquisition Partner, EMEA &amp; APAC<br>Northwind Industries Holdings GmbH &amp; Co. KG</p></td></tr></table></div></div>';

const msg = (id, overrides) => ({
  id,
  messageId: id,
  type: "initial",
  direction: "outgoing",
  from: ME,
  to: [],
  cc: [],
  bcc: [],
  attachmentsMeta: [],
  clicksCount: 0,
  opensCount: 0,
  isReplied: false,
  ...overrides,
});

const CV_FILES = [
  "Aleksandra_Wisniewska-Kowalczyk_CV_Senior_Product_Design_Engineer_2026_FINAL_v12.pdf",
  "Portfolio – Case studies (Design Systems, Platform UX) [compressed].pdf",
  "Cover letter.docx",
  "References.pdf",
  "IMG_20251214_183022_HDR_portrait_edited_edited.jpg",
  "Certificates_AWS_Google_Meta_2024-2026.zip",
  "Salary expectations.xlsx",
].map((filename, i) => ({
  filename,
  mimeType: "application/octet-stream",
  size: [140212, 18432000, 23110, 51200, 4718592, 9437184, 10240][i],
  url: "#",
  _id: `worst-att-${i}`,
}));

const thread = (n, overrides) => ({
  threadId: `worst-thread-${n}`,
  participants: [],
  totalClicks: 0,
  isReplied: false,
  repliesCount: 0,
  ...overrides,
});

const worstThreads = () => [
  // Long unbreakable address, long subject, three follow-ups, an Outlook reply
  // with a long link, seven attachments with long names.
  thread(1, {
    subject:
      "Application: Senior Product Design Engineer, Platform Infrastructure (Req #R-2025-004812) — referred by Aleksandra Wiśniewska-Kowalczyk",
    lastActivityAt: "2026-12-22T16:05:00.000Z",
    totalClicks: 37,
    isReplied: true,
    repliesCount: 1,
    messages: [
      msg("w1-1", {
        to: ["bartholomew.fitzgerald@northwind-industries-holdings.test"],
        subject:
          "Application: Senior Product Design Engineer, Platform Infrastructure (Req #R-2025-004812) — referred by Aleksandra Wiśniewska-Kowalczyk",
        htmlBody: APPLICATION_HTML,
        preview: preview(APPLICATION_HTML),
        sentAt: "2026-11-24T09:12:00.000Z",
        attachmentsMeta: CV_FILES,
        clicksCount: 1,
        opensCount: 1,
      }),
      ...[1, 2, 3].map((k) =>
        msg(`w1-f${k}`, {
          type: "followup",
          to: ["bartholomew.fitzgerald@northwind-industries-holdings.test"],
          subject:
            "Re: Re: Application: Senior Product Design Engineer, Platform Infrastructure (Req #R-2025-004812)",
          htmlBody: "<p>Hi Bartholomew,</p><p>Just following up on my application.</p>",
          preview: preview("<p>Hi Bartholomew,</p><p>Just following up on my application.</p>"),
          sentAt: `2026-12-0${k * 2}T09:00:00.000Z`,
          clicksCount: k === 1 ? 1 : 0,
          opensCount: k === 1 ? 1 : 12,
        }),
      ),
      msg("w1-r", {
        type: "reply",
        direction: "incoming",
        from: "Bartholomew Fitzgerald <bartholomew.fitzgerald@northwind-industries-holdings.test>",
        to: [ME],
        subject: "RE: Application: Senior Product Design Engineer, Platform Infrastructure (Req #R-2025-004812)",
        htmlBody: OUTLOOK_REPLY_HTML,
        preview: preview(OUTLOOK_REPLY_HTML),
        sentAt: "2026-12-22T16:05:00.000Z",
        isReplied: true,
      }),
    ],
  }),
  // Shortest realistic address and no subject: the preview has to stand in.
  thread(2, {
    subject: "",
    lastActivityAt: "2026-12-24T11:00:00.000Z",
    messages: [
      msg("w2-1", {
        to: ["jo@ab.test"],
        subject: "",
        htmlBody: "<p>Hi Jo,</p><p>As discussed at the meetup, here is my CV.</p>",
        preview: preview("<p>Hi Jo,</p><p>As discussed at the meetup, here is my CV.</p>"),
        sentAt: "2026-12-24T11:00:00.000Z",
      }),
    ],
  }),
  // Applicant-tracking address with plus-addressing: the name is derived
  // from "talent+frontend-2026".
  thread(3, {
    subject: "Frontend Developer (React) — Umbrella Corporation",
    lastActivityAt: "2026-12-17T08:00:00.000Z",
    totalClicks: 4,
    messages: [
      msg("w3-1", {
        to: ["talent+frontend-2026@hire.lever.test"],
        subject: "Frontend Developer (React) — Umbrella Corporation",
        htmlBody: "<p>Hello,</p><p>Please find my application attached.</p>",
        preview: preview("<p>Hello,</p><p>Please find my application attached.</p>"),
        sentAt: "2026-12-17T08:00:00.000Z",
        clicksCount: 4,
        opensCount: 9,
      }),
    ],
  }),
  // Internationalised address (Gmail delivers to these): non-ASCII local part.
  thread(4, {
    subject: "Candidature spontanée — Développeuse Frontend (CDI, Paris ou télétravail)",
    lastActivityAt: "2026-12-15T07:30:00.000Z",
    messages: [
      msg("w4-1", {
        to: ["renée.dubois@maison-logiciel.test"],
        subject: "Candidature spontanée — Développeuse Frontend (CDI, Paris ou télétravail)",
        htmlBody: "<p>Bonjour Renée,</p><p>Je me permets de vous adresser ma candidature.</p>",
        preview: preview("<p>Bonjour Renée,</p><p>Je me permets de vous adresser ma candidature.</p>"),
        sentAt: "2026-12-15T07:30:00.000Z",
        opensCount: 1,
        clicksCount: 1,
      }),
    ],
    totalClicks: 1,
  }),
  // lastActivityAt is optional in threadModel: missing on older threads.
  thread(5, {
    subject: "Backend Developer | Node.js",
    lastActivityAt: undefined,
    messages: [
      msg("w5-1", {
        to: ["hr@initech.test"],
        subject: "Backend Developer | Node.js",
        htmlBody: "<p>Hi,</p><p>Applying for the Backend Developer role.</p>",
        preview: preview("<p>Hi,</p><p>Applying for the Backend Developer role.</p>"),
        sentAt: undefined,
      }),
    ],
  }),
  // Right-to-left subject.
  thread(6, {
    subject: "طلب توظيف: مهندس واجهات أمامية — فريق المنصة",
    lastActivityAt: "2026-12-12T10:00:00.000Z",
    messages: [
      msg("w6-1", {
        to: ["careers@gulf-digital-solutions.test"],
        subject: "طلب توظيف: مهندس واجهات أمامية — فريق المنصة",
        htmlBody: "<p>السلام عليكم،</p><p>أتقدم بطلب لوظيفة مهندس واجهات أمامية.</p>",
        preview: preview("<p>السلام عليكم،</p><p>أتقدم بطلب لوظيفة مهندس واجهات أمامية.</p>"),
        sentAt: "2026-12-12T10:00:00.000Z",
        opensCount: 3,
      }),
    ],
  }),
  // Characters that must render literally.
  thread(7, {
    subject: 'R&D Engineer — "Platform" team <Bangalore / Remote>',
    lastActivityAt: "2026-12-10T10:00:00.000Z",
    totalClicks: 2,
    messages: [
      msg("w7-1", {
        to: ["r&d-hiring@acme.test"],
        subject: 'R&D Engineer — "Platform" team <Bangalore / Remote>',
        htmlBody: "<p>Hi,</p><p>Applying for R&amp;D Engineer &lt;Platform&gt;.</p>",
        preview: preview("<p>Hi,</p><p>Applying for R&amp;D Engineer &lt;Platform&gt;.</p>"),
        sentAt: "2026-12-10T10:00:00.000Z",
        clicksCount: 2,
        opensCount: 1,
      }),
    ],
  }),
  // Reply stored as plain text only (no htmlBody), long enough to clamp.
  thread(8, {
    subject: "Staff Frontend Engineer, Design Systems",
    lastActivityAt: "2026-12-09T15:00:00.000Z",
    isReplied: true,
    repliesCount: 1,
    messages: [
      msg("w8-1", {
        to: ["recruiting@northwind-industries-holdings.test"],
        subject: "Staff Frontend Engineer, Design Systems",
        htmlBody: "<p>Hi,</p><p>Applying for Staff Frontend Engineer.</p>",
        preview: preview("<p>Hi,</p><p>Applying for Staff Frontend Engineer.</p>"),
        sentAt: "2026-12-01T10:00:00.000Z",
      }),
      msg("w8-r", {
        type: "reply",
        direction: "incoming",
        from: "recruiting@northwind-industries-holdings.test",
        to: [ME],
        subject: "Re: Staff Frontend Engineer, Design Systems",
        htmlBody: "",
        message:
          "Hi Aleksandra, thanks for your interest. Unfortunately the Staff Frontend Engineer role has been filled internally. We were impressed by your design systems work and would like to keep your profile on file for the Senior role opening in Q2. If that is of interest, reply to this email with your availability for a 30-minute call in the week of 12 January, and please include your current notice period and whether you would consider relocating to Munich or Warsaw.",
        sentAt: "2026-12-09T15:00:00.000Z",
        isReplied: true,
      }),
    ],
  }),
];

const oneThread = () => [
  thread(1, {
    subject: "Frontend Developer",
    lastActivityAt: "2026-12-25T10:00:00.000Z",
    totalClicks: 1,
    messages: [
      msg("o1-1", {
        to: ["dana@initech.test"],
        subject: "Frontend Developer",
        htmlBody: "<p>Hi Dana,</p><p>Applying for Frontend Developer.</p>",
        preview: preview("<p>Hi Dana,</p><p>Applying for Frontend Developer.</p>"),
        sentAt: "2026-12-25T10:00:00.000Z",
        opensCount: 1,
        clicksCount: 1,
        attachmentsMeta: CV_FILES.slice(0, 1),
      }),
    ],
  }),
];

const COMPANIES = ["initech", "globex", "acme", "umbrella", "hooli", "stark-industries", "wayne-enterprises", "soylent"];

const hugeThreads = () =>
  Array.from({ length: 1000 }, (_, i) => {
    const to = `recruiter${i}@${COMPANIES[i % COMPANIES.length]}.test`;
    const sentAt = new Date(Date.UTC(2026, 10, 1 + (i % 50))).toISOString();
    return thread(1000 + i, {
      subject: `Application for Software Engineer ${i + 1}`,
      lastActivityAt: sentAt,
      totalClicks: i % 5 === 0 ? 1 : 0,
      messages: [
        msg(`h${i}`, {
          to: [to],
          subject: `Application for Software Engineer ${i + 1}`,
          preview: "Hi,Applying for the Software Engineer role.",
          sentAt,
        }),
      ],
    });
  });

// ---------------------------------------------------------------- KPI

// Shape and rounding from gmail.controller.js getDashboardKPI.
const worstKpi = {
  totalSent: 1284,
  totalReplied: 23,
  replyRate: 2,
  totalClicked: 418,
  clickRate: 33,
  interestedLeads: 395,
  noResponse: 1261,
  uniqueFollowedUp: 1,
  followupNeeded: 1047,
  totalDrafts: 1,
};

// One application, clicked, then a clicked follow-up: totalClicked counts
// messages (initial + follow-up) but totalSent counts only initial ones.
const oneKpi = {
  totalSent: 1,
  totalReplied: 0,
  replyRate: 0,
  totalClicked: 2,
  clickRate: 200,
  interestedLeads: 2,
  noResponse: 1,
  uniqueFollowedUp: 1,
  followupNeeded: 1,
  totalDrafts: 1,
};

const emptyKpi = {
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
};

// ---------------------------------------------------------------- drafts

const draft = (n, { title, subject, html, attachments = [] }) => ({
  id: `worst-draft-${n}`,
  title,
  subject,
  body: html,
  body_preview: preview(html),
  attachments,
});

const worstDrafts = () => [
  draft(1, {
    title: "Senior Product Design Engineer — Platform Infrastructure (EMEA)",
    subject:
      "Application: Senior Product Design Engineer, Platform Infrastructure — 8 years in design systems, React and accessibility",
    html: APPLICATION_HTML,
    attachments: CV_FILES,
  }),
  // Title and subject never filled in: saving only needs a body.
  draft(2, { title: "", subject: "", html: "<p>Hi {{firstName}},</p><p>Following up on my application.</p>" }),
  draft(3, { title: "QA", subject: "QA Engineer", html: "<p>Hi,</p><p>QA application.</p>" }),
  draft(4, {
    title: "Initiativbewerbung Softwareentwicklung",
    subject: "Initiativbewerbung als Softwareentwicklerin (m/w/d) – Benachrichtigungseinstellungen-Team",
    html: "<p>Sehr geehrte Damen und Herren,</p><p>hiermit bewerbe ich mich initiativ.</p>",
  }),
  draft(5, {
    title: "R&D",
    subject: 'R&D Engineer — "Platform" team <Bangalore / Remote>',
    html: "<p>Hi,</p><p>Applying for R&amp;D Engineer &lt;Platform&gt;.</p>",
  }),
  // Same title as draft 3: the subject is the only difference.
  draft(6, { title: "QA", subject: "QA Automation Engineer (Playwright)", html: "<p>Hi,</p><p>QA automation.</p>" }),
];

const oneDraft = () => [
  draft(1, {
    title: "Frontend",
    subject: "Frontend Developer",
    html: "<p>Hi,</p><p>Applying for Frontend Developer.</p>",
    attachments: CV_FILES.slice(0, 1),
  }),
];

const hugeDrafts = () =>
  Array.from({ length: 1000 }, (_, i) =>
    draft(1000 + i, {
      title: `Role ${i + 1}`,
      subject: `Application for Software Engineer ${i + 1}`,
      html: "<p>Hi,</p><p>Applying for the Software Engineer role.</p>",
    }),
  );

// DraftPicker reads the raw API shape (textBody as body, htmlBody).
const toPicker = (d) => ({
  id: d.id,
  title: d.title,
  subject: d.subject,
  body: stripHtml(d.body),
  htmlBody: d.body,
  attachments: d.attachments,
});

// ---------------------------------------------------------------- contacts

const contact = (n, overrides) => ({
  id: `worst-contact-${n}`,
  firstName: null,
  lastName: null,
  company: null,
  variables: {},
  lastContactedAt: null,
  ...overrides,
});

const worstContacts = () => [
  contact(1, {
    email: "aleksandra.wisniewska-kowalczyk@northwind-industries-holdings.test",
    firstName: "Aleksandra",
    lastName: "Wiśniewska-Kowalczyk",
    company: "Northwind Industries Holdings GmbH & Co. KG",
    variables: {
      role: "Senior Product Design Engineer, Platform Infrastructure",
      referrer: "Bartholomew Fitzgerald",
      jobUrl: LONG_URL,
    },
    lastContactedAt: "2026-12-22T16:05:00.000Z",
  }),
  // Only the required field.
  contact(2, { email: "jo@ab.test" }),
  // Name copied from LinkedIn: emoji first.
  contact(3, {
    email: "maya.chen@hooli.test",
    firstName: "🌱 Maya",
    lastName: "Chen",
    company: "Hooli",
    lastContactedAt: "2026-12-20T10:00:00.000Z",
  }),
  // A CSV import with every column mapped to a variable.
  contact(4, {
    email: "christopher.montgomery@wayne-enterprises.test",
    firstName: "Christopher Alexander",
    lastName: "Montgomery III",
    company: "Wayne Enterprises",
    variables: {
      role: "Engineering Manager",
      team: "Payments",
      location: "Remote (EU)",
      source: "LinkedIn",
      jobId: "R-2025-004812",
      salaryBand: "€95,000–€120,000",
      noticePeriod: "3 months",
      recruiter: "Jo",
      timezone: "Europe/Warsaw",
      interviewStage: "Take-home",
      portfolio: "https://dribbble.test/aleksandra-wk",
      notes: "Prefers email over calls",
    },
    lastContactedAt: "2026-11-30T10:00:00.000Z",
  }),
  contact(5, {
    email: "wang.xiuying@globex.test",
    firstName: "王秀英",
    company: "环球科技（上海）有限公司",
    lastContactedAt: "2026-12-01T10:00:00.000Z",
  }),
  contact(6, {
    email: "dana@initech.test",
    firstName: "dana",
    company: "R&D <Initech>",
    lastContactedAt: "1970-01-01T00:00:00.000Z",
  }),
];

const hugeContacts = () =>
  Array.from({ length: 1284 }, (_, i) =>
    contact(1000 + i, {
      email: `recruiter${i}@${COMPANIES[i % COMPANIES.length]}.test`,
      firstName: `Recruiter`,
      lastName: `${i + 1}`,
      company: COMPANIES[i % COMPANIES.length],
      lastContactedAt: new Date(Date.UTC(2026, 10, 1 + (i % 50))).toISOString(),
    }),
  );

// ---------------------------------------------------------------- scheduled

const scheduled = (n, overrides) => ({
  id: `worst-scheduled-${n}`,
  to: [],
  subject: "",
  bodyPreview: "",
  attachments: [],
  status: "Scheduled",
  scheduledAt: "2026-12-29T09:00:00.000Z",
  results: [],
  lastError: null,
  ...overrides,
});

const MASS = Array.from({ length: 412 }, (_, i) => `recruiter${i}@${COMPANIES[i % COMPANIES.length]}.test`);

const worstScheduled = () => [
  // A mass send near Gmail's daily cap, with seven attachments.
  scheduled(1, {
    to: MASS,
    subject:
      "Application: Senior Product Design Engineer, Platform Infrastructure — {{company}} ({{role}})",
    bodyPreview: preview(APPLICATION_HTML),
    attachments: CV_FILES,
    // Late evening on the US west coast is the next day in UTC.
    scheduledAt: "2026-12-31T23:30:00-08:00",
  }),
  scheduled(2, {
    to: ["bartholomew.fitzgerald@northwind-industries-holdings.test", "jo@ab.test", "hr@initech.test"],
    subject: "Frontend Developer",
    bodyPreview: "Hi {{firstName}},I’m applying for the Frontend Developer role.",
    status: "PartiallySent",
    sentAt: "2026-12-20T09:00:03.000Z",
    results: [
      { recipient: "bartholomew.fitzgerald@northwind-industries-holdings.test", success: true },
      { recipient: "jo@ab.test", success: false },
      { recipient: "hr@initech.test", success: false, skipped: true },
    ],
  }),
  // lastError is error.message from the send path.
  scheduled(3, {
    to: ["hr@initech.test"],
    subject: "Backend Developer | Node.js",
    bodyPreview: "Hi,Applying for the Backend Developer role.",
    status: "Failed",
    lastError: "invalid_grant: Token has been expired or revoked.",
  }),
  scheduled(4, { to: ["jo@ab.test"], status: "Processing" }),
  scheduled(5, {
    to: ["r&d-hiring@acme.test"],
    subject: 'R&D Engineer — "Platform" team <Bangalore / Remote>',
    bodyPreview: "Hi,Applying for R&D Engineer <Platform>.",
    status: "Cancelled",
  }),
];

const oneScheduled = () => [
  scheduled(1, {
    to: ["dana@initech.test"],
    subject: "Frontend Developer",
    bodyPreview: "Hi Dana,Applying for Frontend Developer.",
    attachments: CV_FILES.slice(0, 1),
  }),
];

const hugeScheduled = () =>
  Array.from({ length: 1000 }, (_, i) =>
    scheduled(1000 + i, {
      to: [`recruiter${i}@${COMPANIES[i % COMPANIES.length]}.test`],
      subject: `Application for Software Engineer ${i + 1}`,
      bodyPreview: "Hi,Applying for the Software Engineer role.",
      scheduledAt: new Date(Date.UTC(2027, 0, 1 + (i % 300))).toISOString(),
    }),
  );

// ---------------------------------------------------------------- account

// Overrides userContext (see MainLayout). Shape from ContextProvider.fetchAccounts.
const worstAccount = {
  userName: "Aleksandra Wiśniewska-Kowalczyk",
  accounts: [
    {
      id: "worst-user",
      email: ME,
      gmailAccountId: "worst-gmail-1",
      isPrimary: true,
      connectedAt: new Date("2025-03-02T10:00:00.000Z"),
      needsReconnect: true,
      addonLastSeenAt: null,
    },
    {
      id: "worst-user",
      email: "aleksandra@wisniewska-kowalczyk-design-studio.test",
      gmailAccountId: "worst-gmail-2",
      isPrimary: false,
      // createdAt missing on an account connected before it was stored.
      connectedAt: new Date(undefined),
      needsReconnect: false,
      addonLastSeenAt: "2026-12-26T08:00:00.000Z",
    },
    {
      id: "worst-user",
      email: "jo.k@gmail.test",
      gmailAccountId: "worst-gmail-3",
      isPrimary: false,
      connectedAt: new Date("2026-12-26T09:00:00.000Z"),
      needsReconnect: false,
    },
  ],
};

// ---------------------------------------------------------------- all

const NONE = [];

export const buildFixtures = () => {
  const drafts = worstDrafts();
  const one = oneDraft();
  const huge = hugeDrafts();
  return {
    worst: {
      followups: worstFollowups(),
      threads: worstThreads(),
      kpi: worstKpi,
      drafts,
      pickerDrafts: drafts.map(toPicker),
      contacts: worstContacts(),
      scheduled: worstScheduled(),
      account: worstAccount,
    },
    empty: {
      followups: NONE,
      threads: NONE,
      kpi: emptyKpi,
      drafts: NONE,
      pickerDrafts: NONE,
      contacts: NONE,
      scheduled: NONE,
    },
    one: {
      followups: oneFollowup(),
      threads: oneThread(),
      kpi: oneKpi,
      drafts: one,
      pickerDrafts: one.map(toPicker),
      contacts: worstContacts().slice(1, 2),
      scheduled: oneScheduled(),
    },
    huge: {
      followups: hugeFollowups(),
      threads: hugeThreads(),
      kpi: worstKpi,
      drafts: huge,
      pickerDrafts: huge.map(toPicker),
      contacts: hugeContacts(),
      scheduled: hugeScheduled(),
    },
  };
};
