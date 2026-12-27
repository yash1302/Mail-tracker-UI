export const MAX_SCHEDULE_DAYS_AHEAD = 365;

export const SCHEDULE_STATUSES = [
  "Scheduled",
  "Processing",
  "Sent",
  "PartiallySent",
  "Failed",
  "Cancelled",
];

export const userTimezone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone;

// "" for a missing or broken date (an empty picker), instead of throwing.
export const toLocalInputValue = (date) => {
  const d = new Date(date);
  if (date == null || Number.isNaN(d.getTime())) return "";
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

// "" for a missing or broken date, never "Invalid Date".
export const formatScheduledAt = (date) => {
  const d = new Date(date);
  if (date == null || Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export const parseEmailList = (text) =>
  text
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
