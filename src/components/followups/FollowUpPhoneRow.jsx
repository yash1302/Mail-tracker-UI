import { useContext } from "react";
import { FiCheck, FiChevronRight, FiCornerUpLeft, FiPause, FiPlay, FiRepeat, FiUser } from "react-icons/fi";
import { userContext } from "../../context/userContext.js";
import { useFollowUpAction } from "../../hooks/useFollowUpAction.js";
import { useSavedCompany } from "../../hooks/useSavedCompany.js";
import { daysSince, hiringToolFromEmail, recipientEmail, recipientIdentity } from "../../utils/recipient.js";
import Avatar from "../common/Avatar.jsx";
import Badge from "../common/Badge.jsx";
import EmailText from "../common/EmailText.jsx";
import Menu from "../common/Menu.jsx";
import Skeleton from "../common/Skeleton.jsx";

// One item of the meta line, with its "·" in the 12px before it (as in the
// Scheduled phone rows).
const META_ITEM =
  "relative min-w-0 pl-3 before:absolute before:left-0 before:w-3 before:text-center before:content-['·']";

const ageTone =(days) => (days >= 14 ? "text-bad" : days >= 10 ? "text-warn" : "text-ink-3");

// The same actions as the desktop FollowUpRow, by state; Follow up is the row tap.
const actionsFor = (row, canAutomate) => {
  // Resuming a paused automatic series lets it send on its own again.
  const resume = ["resume", row.auto?.status === "Paused" ? "Resume automatic" : "Resume", FiPlay];
  if (row.status === "Pending") {
    return [
      ...(canAutomate ? [["automate", "Automatic follow-ups", FiRepeat]] : []),
      ["replied", "They replied", FiCornerUpLeft],
      ["snooze", "Stop following up", FiPause],
      ["complete", "Mark complete", FiCheck],
    ];
  }
  if (row.status === "Stopped") {
    // Stopped because they replied: offering "They replied" again is noise.
    return row.stoppedReason === "REPLIED"
      ? [resume]
      : [
          resume,
          ["replied", "They replied", FiCornerUpLeft],
        ];
  }
  return [];
};

// Phone skeleton: the same shape as FollowUpPhoneRow, so nothing jumps when rows load.
export const FollowUpPhoneSkeletonRow = () => (
  <li className="flex items-center gap-3 border-b border-line py-3 pl-4 pr-12 last:border-b-0">
    <Skeleton className="h-7 w-7 shrink-0 self-start rounded-md" />
    <div className="flex min-w-0 flex-1 flex-col gap-2 pt-0.5">
      <Skeleton className="h-3.5 w-32 max-w-full" />
      <Skeleton className="h-3 w-48 max-w-full" />
      <Skeleton className="h-2.5 w-40 max-w-full" />
    </div>
  </li>
);

// Phone row (below md): one tap opens the follow-up form for a pending lead, or
// the thread otherwise; They replied / Stop / Mark complete / Resume sit in •••.
const FollowUpPhoneRow = ({ row, onOpen, onAutomate, handlegetFollowUpsApi }) => {
  const { demoMode } = useContext(userContext);
  const { isActing, handleAction } = useFollowUpAction(row, handlegetFollowUpsApi);
  const email = recipientEmail(row);
  const savedCompany = useSavedCompany(email, !demoMode && !!hiringToolFromEmail(email));
  const { title, subtitle, via } = recipientIdentity(row, savedCompany);
  const label = title || "Unknown recipient";
  const days = daysSince(row);
  const actions = actionsFor(row, !!onAutomate && !!email);
  const state =
    row.status === "Stopped"
      ? `Stopped · ${row.stoppedReason === "REPLIED" ? "replied" : "manual"}`
      : row.status === "Completed"
        ? "Completed"
        : null;

  return (
    <li
      aria-busy={isActing || undefined}
      className={`flex items-stretch border-b border-line last:border-b-0 ${
        row.status === "Completed" || isActing ? "opacity-60" : ""
      }`}
    >
      <button
        type="button"
        onClick={() => onOpen(row)}
        disabled={isActing}
        className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 pr-1 text-left transition-colors duration-100 active:bg-paper"
      >
        <span className="self-start">
          <Avatar name={title} size="sm" fallback={<FiUser size={13} aria-hidden="true" />} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-start justify-between gap-2">
            {/* Up to 2 lines: the company is what tells rows apart. */}
            <span
              dir="auto"
              className="line-clamp-2 min-w-0 text-[14px] font-medium leading-5 text-ink [overflow-wrap:anywhere]"
            >
              {label}
            </span>
            {days !== null && (
              <span className={`shrink-0 font-mono text-[12px] leading-5 tabular-nums ${ageTone(days)}`}>{days}d</span>
            )}
          </span>
          {subtitle && <span dir="auto" className="truncate text-[13px] text-ink-2">{subtitle}</span>}
          {(email || via) && (
            // Wraps: an address that can't fit beside "via Greenhouse" gets the
            // whole line ("no…@gree…" told nothing). The "·" sits in the 12px
            // before each item, so the -ml-3 clips it at a line start.
            <span className="min-w-0 overflow-hidden font-mono text-[11px] text-ink-3">
              <span className="-ml-3 flex flex-wrap">
                {email && (
                  <span className={`flex min-w-0 ${META_ITEM}`}>
                    <EmailText email={email} />
                  </span>
                )}
                {via && <span className={`whitespace-nowrap ${META_ITEM}`}>via {via}</span>}
              </span>
            </span>
          )}
          {state && (
            <Badge tone={row.status === "Completed" ? "ok" : "neutral"} className="mt-1 self-start">
              {state}
            </Badge>
          )}
        </span>
        {!actions.length && <FiChevronRight size={16} className="shrink-0 text-ink-3" aria-hidden="true" />}
      </button>
      {actions.length > 0 && (
        // 48px column; the 36px ••• gets a 44px hit area (phones only).
        <span className="flex w-12 shrink-0 items-start justify-center pt-2.5">
          <Menu
            label={`More actions for ${label}`}
            disabled={isActing}
            triggerClassName="relative before:absolute before:-inset-[5px] before:content-[''] md:before:hidden"
            items={actions.map(([key, text, icon]) => ({ label: text, icon, onSelect: () => (key === "automate" ? onAutomate(row) : handleAction(key)) }))}
          />
        </span>
      )}
    </li>
  );
};

export default FollowUpPhoneRow;
