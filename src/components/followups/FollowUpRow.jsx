import { useContext } from "react";
import { FiSend, FiPause, FiPlay, FiCheck, FiCornerUpLeft, FiRepeat, FiUser } from "react-icons/fi";
import { userContext } from "../../context/userContext.js";
import { useFollowUpAction } from "../../hooks/useFollowUpAction.js";
import {
  daysSince,
  formatCount,
  fullDate,
  hiringToolFromEmail,
  recipientEmail,
  recipientIdentity,
} from "../../utils/recipient.js";
import { useSavedCompany } from "../../hooks/useSavedCompany.js";
import Avatar from "../common/Avatar.jsx";
import Badge from "../common/Badge.jsx";
import Button from "../common/Button.jsx";
import Menu from "../common/Menu.jsx";

const ageTone = (days) => {
  if (days >= 14) return "text-bad";
  if (days >= 10) return "text-warn";
  return "text-ink";
};

const StatusBadge = ({ row }) => {
  if (row.status === "Stopped") {
    return (
      <Badge tone="neutral" className="shrink-0">
        Stopped · {row.stoppedReason === "REPLIED" ? "replied" : "manual"}
      </Badge>
    );
  }
  if (row.status === "Completed") return <Badge status="Completed" className="shrink-0" />;
  return null;
};

const FollowUpRow = ({ row, openCompose, onAutomate, handlegetFollowUpsApi, compact = false }) => {
  const { demoMode } = useContext(userContext);
  const { loadingAction, isActing, handleAction } = useFollowUpAction(row, handlegetFollowUpsApi);

  const { status } = row;
  const email = recipientEmail(row);
  const savedCompany = useSavedCompany(email, !demoMode && !!hiringToolFromEmail(email));
  const { title, subtitle, via } = recipientIdentity(row, savedCompany);
  // A lead with no address has no title at all: say so instead of a blank line.
  const label = title || "Unknown recipient";
  const days = daysSince(row);
  const opens = Number.isFinite(row.opens) ? row.opens : null;
  const sentOn = fullDate(row.sentAt);
  // Stopped because they replied: offering "They replied" again is noise.
  const repliedAlready = status === "Stopped" && row.stoppedReason === "REPLIED";

  const age = days !== null && (
    <span
      title={sentOn ? `Sent ${sentOn}` : undefined}
      className={`font-mono tabular-nums ${ageTone(days)}`}
    >
      {days}d
    </span>
  );

  const actions = (
    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
      {status === "Pending" && (
        <>
          <Button variant="primary" size="sm" icon={FiSend} disabled={isActing} onClick={() => openCompose(row)}>
            Follow up
          </Button>
          <Button
            size="sm"
            icon={FiCornerUpLeft}
            loading={loadingAction === "replied"}
            disabled={isActing}
            onClick={() => handleAction("replied")}
          >
            They replied
          </Button>
          <Menu
            label={`More actions for ${label}`}
            disabled={isActing}
            items={[
              ...(onAutomate && email
                ? [{ label: "Automatic follow-ups", icon: FiRepeat, onSelect: () => onAutomate(row) }]
                : []),
              { label: "Stop following up", icon: FiPause, onSelect: () => handleAction("snooze") },
              { label: "Mark complete", icon: FiCheck, onSelect: () => handleAction("complete") },
            ]}
          />
        </>
      )}

      {status === "Stopped" && (
        <>
          <Button size="sm" icon={FiPlay} loading={loadingAction === "resume"} disabled={isActing} onClick={() => handleAction("resume")}>
            {/* Resuming a paused automatic series lets it send on its own again. */}
            {row.auto?.status === "Paused" ? "Resume automatic" : "Resume"}
          </Button>
          {!repliedAlready && (
            <Button
              size="sm"
              icon={FiCornerUpLeft}
              loading={loadingAction === "replied"}
              disabled={isActing}
              onClick={() => handleAction("replied")}
            >
              They replied
            </Button>
          )}
        </>
      )}
    </div>
  );

  // Only the email truncates; the hiring tool and the open count never do.
  const meta = (
    <p className="mt-0.5 flex min-w-0 gap-1 font-mono text-[11px] text-ink-3">
      {email && <span className="truncate" title={email}>{email}</span>}
      {via && <span className="shrink-0 whitespace-nowrap">· via {via}</span>}
      {!compact && opens !== null && (
        <span className="shrink-0 whitespace-nowrap">
          {/* No address (an import with gaps): no orphaned "·" at the start. */}
          {email || via ? "· " : ""}
          {formatCount(opens)} open{opens === 1 ? "" : "s"}
        </span>
      )}
    </p>
  );

  if (compact) {
    return (
      <div className={`border-b border-line px-4 py-3 last:border-b-0 ${status === "Completed" ? "opacity-60" : ""}`}>
        <div className="flex items-baseline justify-between gap-2">
          <p dir="auto" className="truncate text-[13px] font-medium text-ink" title={label}>{label}</p>
          <span className="shrink-0 text-[11px]">{age}</span>
        </div>
        {subtitle && (
          <p dir="auto" className="mt-0.5 truncate text-[12.5px] text-ink-2" title={subtitle}>{subtitle}</p>
        )}
        {meta}
        <div className="mt-2.5">{actions}</div>
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 @min-[640px]:grid-cols-[64px_minmax(0,1fr)_auto] gap-y-3 border-b border-line px-5 py-3.5 transition-colors last:border-b-0 hover:bg-paper ${
        status === "Completed" ? "opacity-60" : ""
      }`}
    >
      <div className="flex flex-col items-start">
        {age && (
          <>
            <span className="text-[20px] font-medium leading-none">{age}</span>
            <span className="mt-1 text-[11px] text-ink-3">since sent</span>
          </>
        )}
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={title} fallback={<FiUser size={14} aria-hidden="true" />} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p dir="auto" className="truncate text-[13.5px] font-medium text-ink" title={label}>{label}</p>
            <StatusBadge row={row} />
          </div>
          {subtitle && (
            <p dir="auto" className="mt-0.5 truncate text-[13px] text-ink-2" title={subtitle}>{subtitle}</p>
          )}
          {meta}
        </div>
      </div>

      {/* Below 640px of list width the buttons move to their own full-width
          line, so the company and subject never get squeezed out. */}
      <div className="col-span-2 @min-[640px]:col-span-1">{actions}</div>
    </div>
  );
};

export default FollowUpRow;
