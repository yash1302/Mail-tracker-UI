export const MAX_SCHEDULE_DAYS_AHEAD = 365;

export const SCHEDULE_STATUSES = [
  "Scheduled",
  "Processing",
  "Sent",
  "PartiallySent",
  "Failed",
  "Cancelled",
];

export const SCHEDULE_STATUS_CONFIG = {
  Scheduled: { bg: "#eef2ff", color: "#6366f1" },
  Processing: { bg: "#fef3c7", color: "#d97706" },
  Sent: { bg: "#dcfce7", color: "#16a34a" },
  PartiallySent: { bg: "#ffedd5", color: "#ea580c" },
  Failed: { bg: "#fee2e2", color: "#dc2626" },
  Cancelled: { bg: "#f1f5f9", color: "#64748b" },
};

export const userTimezone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone;

export const toLocalInputValue = (date) => {
  const d = new Date(date);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

export const toScheduleISO = (localValue) => new Date(localValue).toISOString();

export const validateScheduleTime = (localValue) => {
  if (!localValue) return "Pick a date and time";
  const time = new Date(localValue).getTime();
  if (Number.isNaN(time)) return "Invalid date";
  if (time <= Date.now()) return "Scheduled time must be in the future";
  if (time > Date.now() + MAX_SCHEDULE_DAYS_AHEAD * 86400000)
    return `You can schedule up to ${MAX_SCHEDULE_DAYS_AHEAD} days ahead`;
  return null;
};

export const formatScheduledAt = (date) =>
  new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

export const parseEmailList = (text) =>
  text
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
