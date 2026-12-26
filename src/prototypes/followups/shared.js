// Shared bits for the dev-only Follow-ups prototype (phone autopilot step A).
// Data is the demo queue plus two prototype-only rows, so the Stopped and
// Completed states and a long address are on screen. Actions only change local
// state: no API call, nothing is sent.
import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { DEMO_FOLLOWUPS } from "../../data/demoData.js";
import { recipientEmail, recipientLabel } from "../../utils/recipient.js";

const EXTRA = [
  {
    ...DEMO_FOLLOWUPS[0],
    followUpId: "proto-followup-6",
    threadId: "proto-thread-6",
    to: ["jane.doe.recruiting@northwind-industries.com"],
    subject: "Application for Backend Engineer (Payments)",
    opens: 9,
    daysSince: 16,
    status: "Stopped",
    stoppedReason: "REPLIED",
  },
  {
    ...DEMO_FOLLOWUPS[1],
    followUpId: "proto-followup-7",
    threadId: "proto-thread-7",
    to: ["no-reply@greenhouse.io"],
    subject: "Acme Robotics: Platform Engineer application",
    opens: 1,
    daysSince: 21,
    status: "Completed",
  },
];

export const FOLLOWUP_THRESHOLD_DAYS = 7;

const TOASTS = {
  snooze: "Stopped following up.",
  complete: "Marked as complete.",
  resume: "Follow-up resumed.",
  replied: "Marked as replied.",
};

const NEXT = {
  snooze: { status: "Stopped", stoppedReason: "MANUAL" },
  complete: { status: "Completed" },
  resume: { status: "Pending", stoppedReason: undefined },
  replied: { status: "Stopped", stoppedReason: "REPLIED" },
};

export const idOf = (row) => row.followUpId || row.id;

// The local queue: rows oldest first (a queue is worked oldest-first), counts,
// and act(row, action) that moves a row between states.
export const useProtoQueue = () => {
  const [rows, setRows] = useState(() =>
    [...DEMO_FOLLOWUPS, ...EXTRA].sort((a, b) => (b.daysSince ?? 0) - (a.daysSince ?? 0)),
  );
  const counts = useMemo(
    () => ({
      Pending: rows.filter((x) => x.status === "Pending").length,
      Stopped: rows.filter((x) => x.status === "Stopped").length,
      Completed: rows.filter((x) => x.status === "Completed").length,
      All: rows.length,
    }),
    [rows],
  );
  const act = (row, action) => {
    setRows((all) => all.map((x) => (idOf(x) === idOf(row) ? { ...x, ...NEXT[action] } : x)));
    toast.success(TOASTS[action]);
  };
  return { rows, counts, act };
};

export const matches = (row, filter, search) => {
  const okFilter = filter === "All" || row.status === filter;
  const q = search.trim().toLowerCase();
  if (!okFilter) return false;
  if (!q) return true;
  return (
    recipientEmail(row).toLowerCase().includes(q) ||
    (row.subject || "").toLowerCase().includes(q) ||
    recipientLabel(row).toLowerCase().includes(q)
  );
};

// What EmailDetailModal expects, shaped exactly like FollowUpQueue's openCompose.
export const toViewMail = (row) => ({
  threadId: row.threadId,
  followUpId: idOf(row),
  gmailUrl: row.gmailUrl,
  isReplied: row.isReplied,
  subject: row.subject,
  email: recipientEmail(row),
  name: recipientLabel(row),
  messages: [
    {
      id: row.messageId,
      type: "initial",
      direction: "outgoing",
      subject: row.subject,
      htmlBody: row.htmlBody || "",
      sentAt: row.sentAt || new Date(),
    },
  ],
  status: "Pending",
});

export const ageTone = (days) => (days >= 14 ? "text-bad" : days >= 10 ? "text-warn" : "text-ink-3");

// Row actions by state, the same set as the desktop FollowUpRow.
export const actionsFor = (row) => {
  if (row.status === "Pending") {
    return [
      ["replied", "They replied"],
      ["snooze", "Stop following up"],
      ["complete", "Mark complete"],
    ];
  }
  if (row.status === "Stopped") {
    return row.stoppedReason === "REPLIED"
      ? [["resume", "Resume"]]
      : [
          ["resume", "Resume"],
          ["replied", "They replied"],
        ];
  }
  return [];
};

export const stateLabel = (row) => {
  if (row.status === "Stopped") return `Stopped · ${row.stoppedReason === "REPLIED" ? "replied" : "manual"}`;
  if (row.status === "Completed") return "Completed";
  return null;
};
