import { useSearchParams } from "react-router-dom";

// Dev-only fixtures for stress-testing the email popup (EmailDetailModal,
// /break-ui). Open any page with ?mail=<state> and open a popup: the thread it
// shows is swapped for the fixture at the modal's prop boundary. Never shipped.

// Built on first use, inside a function: every caller is behind import.meta.env.DEV,
// so the production build drops the sample data with it.
const build = () => {
  const LONG_EMAIL = "bartholomew.fitzgerald@northwind-industries-holdings.example.com";
  const LONG_SUBJECT =
    "Re: Fwd: Senior Product Design Engineer, Platform Infrastructure — Northwind Industries Holdings (Warsaw / Remote EU) — portfolio and references";

  const out = (id, type, sentAt, extra = {}) => ({
    id,
    type,
    direction: "outgoing",
    from: "aleksandra.wisniewska-kowalczyk@sub.department.region.example.test",
    to: [LONG_EMAIL],
    subject: LONG_SUBJECT,
    sentAt,
    attachmentsMeta: [],
    opensCount: 0,
    clicksCount: 0,
    ...extra,
  });

  const WORST = {
    threadId: "dev-thread-worst",
    name: "Northwind Industries Holdings · Bartholomew Fitzgerald-Montgomery III",
    email: LONG_EMAIL,
    status: "Sent",
    subject: LONG_SUBJECT,
    messages: [
      out("dev-m1", "initial", "2026-09-14T08:03:00.000Z", {
        htmlBody: `<p>Hi {{firstName | "there"}},</p>
  <p>The full deck is here: https://example.com/workspaces/northwind/projects/q3-partnership-launch/docs/9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f?tab=comments&amp;filter=unresolved</p>
  <p>Our Benachrichtigungseinstellungen­verwaltungsoberfläche ships next sprint. Literal text: &lt;script&gt;alert(1)&lt;/script&gt; **not bold**.</p>
  <p>👩🏽‍💻 Priya and نور الهدى عبد الرحمن will join from the Dubai office.</p>
  <p>Best,<br>Aleksandra Wiśniewska-Kowalczyk<br>Senior Product Design Engineer, Platform Infrastructure</p>`,
        attachmentsMeta: [
          { filename: "Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf", url: "#" },
          { filename: "Aleksandra_Wiśniewska-Kowalczyk_CV_2025_EN_final_FINAL_v3.docx", url: "#" },
          { filename: "a.pdf", url: "#" },
          { filename: "IMG_20250914_183022_HDR_portrait_edited_edited.HEIC" },
        ],
        opensCount: 128_400,
        clicksCount: 12_840,
      }),
      {
        id: "dev-m2",
        type: "message",
        direction: "incoming",
        from: `"Bartholomew Fitzgerald-Montgomery III (Northwind Industries Holdings)" <${LONG_EMAIL}>`,
        subject: "",
        // Plain-text reply with one unbroken URL
        message:
          "Thanks — forwarding to the hiring committee.\n\nhttps://northwind-industries-holdings.example.com/careers/requisitions/2026-SPDE-PLATFORM-INFRA-WARSAW-REMOTE-EU/candidates/aleksandra-wisniewska-kowalczyk/feedback\n\nB.",
        sentAt: "2026-09-15T23:59:59.000Z",
        attachmentsMeta: [],
      },
      out("dev-m3", "followup", "2026-09-22T12:00:00.000Z", {
        subject: "",
        htmlBody: "<p>J</p>",
        opensCount: 1,
        clicksCount: 1,
      }),
      // Missing date, body and counts: what an import with gaps produces
      { id: "dev-m4", direction: "outgoing", type: "followup", from: "", subject: "" },
    ],
  };

  const EMPTY = {
    threadId: "dev-thread-empty",
    name: "",
    email: "",
    subject: "",
    messages: [],
  };

  const ONE = {
    threadId: "dev-thread-one",
    name: "Jo",
    email: "jo@x.io",
    status: "Opened",
    subject: "Hi",
    messages: [
      out("dev-one", "initial", "2026-12-01T09:00:00.000Z", {
        from: "me@x.io",
        to: ["jo@x.io"],
        subject: "Hi",
        htmlBody: "<p>Hi Jo</p>",
        attachmentsMeta: [{ filename: "cv.pdf", url: "#" }],
        opensCount: 1,
        clicksCount: 1,
      }),
    ],
  };

  // A long back-and-forth: 150 messages, alternating sides.
  const HUGE = {
    threadId: "dev-thread-huge",
    name: "Priya Raman",
    email: "priya.raman@stripe.example.com",
    status: "Replied",
    isReplied: true,
    subject: "Weekly sync notes",
    messages: Array.from({ length: 150 }, (_, i) =>
      i % 2
        ? {
            id: `dev-h${i}`,
            type: "reply",
            direction: "incoming",
            from: "priya.raman@stripe.example.com",
            subject: "Re: Weekly sync notes",
            message: `Reply ${i}: sounds good, see you then.`,
            sentAt: new Date(Date.UTC(2026, 0, 1) + i * 86_400_000).toISOString(),
            attachmentsMeta: [],
          }
        : out(`dev-h${i}`, i ? "followup" : "initial", new Date(Date.UTC(2026, 0, 1) + i * 86_400_000).toISOString(), {
            from: "me@example.com",
            subject: "Weekly sync notes",
            htmlBody: `<p>Notes for week ${i / 2 + 1}.</p>`,
            opensCount: i * 7,
            clicksCount: i,
          }),
    ),
  };

  return { worst: WORST, empty: EMPTY, one: ONE, huge: HUGE };
};
let built;
export const mailFixtures = () => (built ??= build());

export const MAIL_STATES = [
  ["demo", "Demo data"],
  ["worst", "Worst case"],
  ["empty", "Empty"],
  ["one", "One"],
  ["huge", "150 messages"],
];

// Returns the fixture for ?mail=<state> while a popup is open, else viewMail.
export const useDevMail = (viewMail) => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV || !viewMail) return viewMail;
  const fixture = mailFixtures()[params.get("mail")];
  return fixture || viewMail;
};
