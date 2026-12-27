// Dev-only fixtures for stress-testing the compose form (/break-ui).
// Each state fills the form the way a real user could: typed or imported
// recipients, a pasted subject and body, attached files, saved drafts.
// Read through ?data=<state> in development only; never shipped.

// Built on first use, inside a function: every caller is behind import.meta.env.DEV,
// so the production build drops the sample data with it.
const build = () => {
  const stored = (name, size) => ({ type: "stored", id: `dev-${name}`, name, size });

  const WORST = {
    recipients: [
      "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
      "a@b.test",
      "first.last+billing-notifications@example.com",
      "aleksandra.wisniewska-kowalczyk@sub.department.region.example.test",
      // imported from a sheet with a typo, so it skipped the Enter-key check
      "priya.raman@stripe",
      "jo@example.org",
    ],
    // pasted from a spreadsheet column, not yet committed with Enter
    recipientInput:
      "chen.wei@example.com, Đặng Thị Ngọc Hân <han.dang@example.test>; ops@example.org",
    cc: [
      "christopher.alexander.montgomery.iii@northwind-industries-holdings.example.com",
      "seán.obrien@example.ie",
    ],
    bcc: ["first.last+outreach-tracking-archive@example.com"],
    subject:
      'Re: Fwd: Q3 partnership proposal — Northwind Industries Holdings × Aleksandra Wiśniewska-Kowalczyk ({{company | "your team"}}) — follow-up after our call on Thursday',
    body: `<p>Hi {{firstName | "there"}},</p>
  <p>Following up on our call — the full deck is here: https://example.com/workspaces/northwind/projects/q3-partnership-launch/docs/9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f?tab=comments&amp;filter=unresolved&amp;highlight=pricing-section</p>
  <p>Our Benachrichtigungseinstellungen­verwaltungsoberfläche ships next sprint. Literal text test: &lt;script&gt;alert(1)&lt;/script&gt; &amp;amp; **not bold**.</p>
  <p>👩🏽‍💻 Priya and نور الهدى عبد الرحمن will join from the Dubai office.</p>
  <p>Best,<br>Aleksandra Wiśniewska-Kowalczyk<br>Senior Product Design Engineer, Platform Infrastructure</p>`,
    attachments: [
      stored("Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf", 18_400_000),
      stored("IMG_20250914_183022_HDR_portrait_edited_edited.HEIC", 6_200_000),
      stored("a.pdf", 1_024),
      stored("Aleksandra_Wiśniewska-Kowalczyk_CV_2025_EN_final_FINAL_v3.docx", 240_000),
      stored("Benachrichtigungseinstellungen.xlsx", 88_000),
    ],
    drafts: [
      {
        id: "dev-draft-long",
        title:
          "Senior Product Design Engineer, Platform Infrastructure — Northwind Industries Holdings (Warsaw / Remote EU) — second-round follow-up with portfolio links and references",
        subject: "Re: Fwd: Senior Product Design Engineer — portfolio and references",
        body: "Hi,\n\nPortfolio: https://example.com/portfolio/aleksandra-wisniewska-kowalczyk/case-studies/design-systems-at-scale?ref=northwind-application",
        htmlBody: "<p>Hi,</p><p>Portfolio: https://example.com/portfolio/aleksandra-wisniewska-kowalczyk/case-studies/design-systems-at-scale?ref=northwind-application</p>",
        attachments: [],
      },
      { id: "dev-draft-empty", title: "", subject: "", body: "", htmlBody: "", attachments: [] },
      {
        id: "dev-draft-short",
        title: "J",
        subject: "Hi",
        body: "Benachrichtigungseinstellungenverwaltungsoberflächenbeschreibung",
        htmlBody: "<p>Benachrichtigungseinstellungenverwaltungsoberflächenbeschreibung</p>",
        attachments: [],
      },
    ],
  };

  const ONE = {
    recipients: ["jo@example.org"],
    recipientInput: "",
    cc: [],
    bcc: [],
    subject: "Hi",
    body: "<p>Hi Jo</p>",
    attachments: [stored("cv.pdf", 52_000)],
    drafts: [
      { id: "dev-draft-one", title: "Intro", subject: "Hi", body: "Hi Jo", htmlBody: "<p>Hi Jo</p>", attachments: [] },
    ],
  };

  const EMPTY = {
    recipients: [],
    recipientInput: "",
    cc: [],
    bcc: [],
    subject: "",
    body: "",
    attachments: [],
    drafts: [],
  };

  const HUGE = {
    ...ONE,
    recipients: Array.from(
      { length: 1284 },
      (_, i) => `member.${String(i + 1).padStart(4, "0")}@northwind-industries-holdings.example.com`,
    ),
    subject: "Northwind all-hands: Q3 partnership update",
    body: "<p>Hi {{firstName}},</p><p>A quick update before Thursday.</p>",
    attachments: [],
  };

  return { worst: WORST, empty: EMPTY, one: ONE, huge: HUGE };
};
let built;
export const composeFixtures = () => (built ??= build());

export const DATA_STATES = [
  ["demo", "Demo data"],
  ["worst", "Worst case"],
  ["empty", "Empty"],
  ["one", "One"],
  ["huge", "1,284"],
];
