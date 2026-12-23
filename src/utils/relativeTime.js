const UNITS = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];

export const formatRelativeTime = (date) => {
  const time = new Date(date).getTime();
  if (Number.isNaN(time)) return "";

  // Clamp to the past so small clock differences don't read as "in 5 seconds"
  const seconds = Math.max(0, Math.round((Date.now() - time) / 1000));
  const unit = UNITS.find(([, size]) => seconds >= size);
  if (!unit) return "just now";

  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(
    -Math.floor(seconds / unit[1]),
    unit[0],
  );
};
