import { useSearchParams } from "react-router-dom";

// Dev-only fixtures for stress-testing /drafts and DraftModal (/break-ui). Open
// /drafts?drafts=<state>: the list is swapped at the page's data boundary.
// Never shipped (the hook returns the real list outside dev).

// Built on first use, inside a function: every caller is behind import.meta.env.DEV,
// so the production build drops the sample data with it.
const build = () => {
  const LONG_EMAIL = "bartholomew.fitzgerald@northwind-industries-holdings.example.com";
  const file = (filename, size, i) => ({
    filename,
    mimeType: filename.endsWith(".pdf") ? "application/pdf" : "application/octet-stream",
    size,
    url: "#",
    _id: `dev-att-${i}`,
  });

  const BODY = `<p>Hi {{firstName | "there"}},</p>
  <p>The portfolio is here: https://example.com/workspaces/northwind/projects/q3-partnership-launch/docs/9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f?tab=comments&amp;filter=unresolved</p>
  <p>Write to ${LONG_EMAIL} if the link does not open. Our Benachrichtigungseinstellungen­verwaltungsoberfläche ships next sprint.</p>
  <p>👩🏽‍💻 Priya and نور الهدى عبد الرحمن will join from the Dubai office.</p>
  <p>Best,<br>Aleksandra Wiśniewska-Kowalczyk</p>`;

  const draft = (id, title, subject, extra = {}) => ({
    id: `dev-draft-${id}`,
    title,
    subject,
    body: BODY,
    body_preview: "Hi there, the portfolio is here: https://example.com/workspaces/northwind/projects/q3…",
    attachments: [],
    ...extra,
  });

  const WORST = [
    // Title pasted from a job board URL: one unbroken 120-character word.
    draft(
      1,
      "https://northwind-industries-holdings.example.com/careers/requisitions/2026-SPDE-PLATFORM-INFRA-WARSAW-REMOTE-EU",
      "Senior Product Design Engineer, Platform Infrastructure — Northwind Industries Holdings (Warsaw / Remote EU) — portfolio, references and availability for a first call",
      {
        attachments: [
          file("Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf", 9_830_400, 1),
          file("Aleksandra_Wiśniewska-Kowalczyk_CV_2025_EN_final_FINAL_v3.docx", 412_000, 2),
          file("a.pdf", 1_024, 3),
          ...Array.from({ length: 9 }, (_, i) =>
            file(`Portfolio_case_study_${String(i + 1).padStart(2, "0")}_Northwind_redesign.pdf`, 2_300_000 + i, i + 4),
          ),
        ],
      },
    ),
    // Long title with spaces (the 200-character limit), unbroken subject.
    draft(
      2,
      "Senior Frontend Engineer applications for fintech and payments companies in Berlin, Amsterdam and Warsaw (React, TypeScript, design systems) — second round with portfolio",
      `Application:${LONG_EMAIL}`,
    ),
    // Missing title, subject and body.
    draft(3, "", "", { body: "", body_preview: "" }),
    // One-letter title, RTL subject, emoji.
    draft(4, "Q", "طلب توظيف: مهندس واجهات أمامية أول 👩🏽‍💻"),
    draft(5, "General", "Hi", { body: "<p>Hi</p>", body_preview: "Hi" }),
    ...Array.from({ length: 7 }, (_, i) =>
      draft(6 + i, `Follow-up ${i + 1}`, `Following up on my application (week ${i + 1})`),
    ),
  ];

  const HUGE = Array.from({ length: 1284 }, (_, i) =>
    draft(i + 1, `Template ${i + 1}`, `Application for role #${(i + 1).toLocaleString("en-US")}`, {
      attachments: i % 3 ? [] : [file("resume.pdf", 140_212, i)],
    }),
  );

  return {
    worst: WORST,
    empty: [],
    one: [draft(1, "Full Stack Developer", "Full Stack Developer | React + Node.js", {
      attachments: [file("resume.pdf", 140_212, 1)],
    })],
    huge: HUGE,
  };
};
let built;
export const draftFixtures = () => (built ??= build());

export const DRAFT_STATES = [
  ["demo", "Demo data"],
  ["worst", "Worst case"],
  ["empty", "Empty"],
  ["one", "One"],
  ["huge", "1,284"],
];

// Returns the fixture for ?drafts=<state>, else the real list.
export const useDevDrafts = (drafts) => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return drafts;
  return draftFixtures()[params.get("drafts")] || drafts;
};
