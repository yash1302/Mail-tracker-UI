import { toDate } from "./recipient.js";

// Automatic follow-ups ("auto" series): the shapes and limits of the API, and the
// words the screens use for them. A reply is known only when it is opened with the
// add-on or marked by hand, so the copy says "when a reply is recorded".
export const MAX_STEPS = 5;
export const MAX_WAIT_DAYS = 30;
export const AI_STEP_COUNT = 3;

const DAY = 86400000;

let stepId = 0;

// Days are kept as typed text, so the field can be empty while the user edits it.
export const newStep = ({ waitDays = 3, body = "" } = {}) => ({
  id: `step-${++stepId}`,
  waitDays: String(waitDays),
  body: body || "",
});

export const hasText = (html = "") =>
  (html || "").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim() !== "";

// The first problem as { id, field, message }, or null when every step can be sent.
export const findStepError = (steps) => {
  for (const { id, waitDays, body } of steps) {
    const days = Number(waitDays);
    if (!String(waitDays).trim() || !Number.isInteger(days) || days < 1 || days > MAX_WAIT_DAYS) {
      return { id, field: "waitDays", message: `Enter 1 to ${MAX_WAIT_DAYS} days` };
    }
    if (!hasText(body)) {
      return { id, field: "body", message: "Write this follow-up, or remove it" };
    }
  }
  return null;
};

// The `followUps` object the API takes.
export const toFollowUps = (steps, remindBefore) => ({
  steps: steps.map(({ waitDays, body }) => ({ waitDays: Number(waitDays), body })),
  remindBefore,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
});

// The date each step would go out, counted from the email before it. `turnOn` is for
// an email that was already sent: nothing goes out within 24 hours of turning on.
export const estimateDates = (steps, from, turnOn = false) => {
  const start = toDate(from);
  if (!start) return steps.map(() => null);
  let time = start.getTime();
  return steps.map(({ waitDays }, i) => {
    const days = Number(waitDays);
    if (!Number.isInteger(days) || days < 1 || days > MAX_WAIT_DAYS) {
      time = NaN;
    } else {
      time += days * DAY;
      if (i === 0 && turnOn) time = Math.max(time, Date.now() + DAY);
    }
    return Number.isNaN(time) ? null : new Date(time);
  });
};

const withYear = (date) => date.getFullYear() !== new Date().getFullYear() && { year: "numeric" };

// "Wed, Dec 30"
export const dayLabel = (value) =>
  toDate(value)?.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...withYear(toDate(value)),
  }) ?? "";

// "4:30 PM"
export const timeLabel = (value) =>
  toDate(value)?.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) ?? "";

export const whenLabel = (value) => [dayLabel(value), timeLabel(value)].filter(Boolean).join(", ");

export const isUpcoming = (auto) =>
  ["Active", "Sending", "Paused", "Failed"].includes(auto?.status);

export const stepsLeft = (auto) => (auto?.steps || []).filter((s) => !s.sentAt);

export const lastSentStep = (auto) => (auto?.steps || []).findLast((s) => s.sentAt);

export const autoBadge = (auto) => {
  switch (auto?.status) {
    case "Active":
      return { tone: "info", label: "On" };
    case "Sending":
      return { tone: "warn", label: "Sending now" };
    case "Paused":
      return { tone: "neutral", label: "Paused" };
    case "Failed":
      return { tone: "bad", label: "Not sent" };
    case "Completed":
      return { tone: "ok", label: "All sent" };
    case "Stopped":
      return auto.stoppedReason === "REPLIED"
        ? { tone: "ok", label: "Reply recorded" }
        : { tone: "neutral", label: "Stopped" };
    default:
      return { tone: "neutral", label: "Off" };
  }
};

// "Follow-up 2 of 3", or how many went out once the series has ended.
export const autoProgress = (auto) => {
  const sent = auto?.sentCount ?? 0;
  const total = auto?.totalCount ?? auto?.steps?.length ?? 0;
  if (isUpcoming(auto)) return `Follow-up ${Math.min(sent + 1, total)} of ${total}`;
  return `${sent} of ${total} sent`;
};
