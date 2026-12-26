import { STATUS_TONES } from "../../utils/statusTones.js";

const TONES = {
  neutral: "bg-paper-2 text-ink-2",
  ok: "bg-ok-tint text-ok",
  info: "bg-info-tint text-info",
  warn: "bg-warn-tint text-warn",
  bad: "bg-bad-tint text-bad",
  accent: "bg-stamp-tint text-stamp-dark",
};

const Badge = ({ tone, status, icon: Icon, className = "", children }) => {
  const resolved = tone || STATUS_TONES[status] || "neutral";
  return (
    <span
      className={`inline-flex items-center gap-1 h-5 px-1.5 rounded text-[11px] font-medium whitespace-nowrap ${TONES[resolved]} ${className}`}
    >
      {Icon && <Icon size={11} />}
      {children ?? status}
    </span>
  );
};

export default Badge;
