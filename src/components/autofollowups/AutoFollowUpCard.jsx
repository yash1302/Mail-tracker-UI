import { FiCornerUpLeft, FiPause, FiPlay, FiRepeat, FiSlash } from "react-icons/fi";
import Badge from "../common/Badge.jsx";
import Button from "../common/Button.jsx";
import Menu from "../common/Menu.jsx";
import useAutoFollowUpAction from "../../hooks/useAutoFollowUpAction.js";
import { autoBadge, autoProgress, whenLabel } from "../../utils/autoFollowUps.js";

const describe = (auto) => {
  switch (auto?.status) {
    case "Active":
      return `${autoProgress(auto)} goes out ${whenLabel(auto.nextSendAt)}, unless a reply is recorded.`;
    case "Sending":
      return `${autoProgress(auto)} is going out now.`;
    case "Paused":
      return `${autoProgress(auto)} is waiting. Nothing goes out until you resume.`;
    case "Failed":
      return `${autoProgress(auto)} wasn't sent. ${auto.lastError || ""}`;
    case "Completed":
      return `${autoProgress(auto)}. No reply recorded.`;
    case "Stopped":
      return auto.stoppedReason === "REPLIED"
        ? `Stopped because a reply was recorded. ${autoProgress(auto)}.`
        : `You stopped these. ${autoProgress(auto)}.`;
    default:
      return "Mail Tracker can send follow-ups for you until a reply is recorded.";
  }
};

// The automatic follow-ups of one sent email, at the top of its thread in the
// email popup: what goes out next, and the controls for it.
const AutoFollowUpCard = ({ auto, followUpId, replyRecorded, onEdit, onChanged }) => {
  const { acting, run } = useAutoFollowUpAction(followUpId, onChanged);
  const status = auto?.status;
  const badge = autoBadge(auto);
  const canTurnOn = !auto || (["Stopped", "Completed"].includes(status) && auto.stoppedReason !== "REPLIED");

  // Nothing to offer once a reply is recorded and no series was ever on.
  if (replyRecorded && !auto) return null;

  const more = [
    status === "Active" && { label: "Pause", icon: FiPause, onSelect: () => run("pause") },
    { label: "They replied", icon: FiCornerUpLeft, onSelect: () => run("replied") },
    { label: "Stop", icon: FiSlash, onSelect: () => run("stop") },
  ].filter(Boolean);

  return (
    <section
      aria-label="Automatic follow-ups"
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-line bg-surface px-4 py-3"
    >
      <div className="min-w-0 flex-1 basis-64">
        <p className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-ink">
          <FiRepeat size={13} className="text-ink-3" />
          Automatic follow-ups
          {auto && <Badge tone={badge.tone}>{badge.label}</Badge>}
        </p>
        <p
          className={`mt-1 text-[12.5px] leading-relaxed [overflow-wrap:anywhere] ${
            status === "Failed" ? "text-bad" : "text-ink-2"
          }`}
        >
          {describe(auto)}
        </p>
      </div>

      {canTurnOn && !replyRecorded && (
        <Button onClick={onEdit} disabled={!!acting} className="max-md:h-11">
          {auto ? "Turn on again" : "Set up"}
        </Button>
      )}
      {["Active", "Paused", "Failed"].includes(status) && (
        <div className="flex items-center gap-2">
          {status !== "Active" && (
            <Button
              icon={FiPlay}
              onClick={() => run("resume")}
              loading={acting === "resume"}
              disabled={!!acting}
              className="max-md:h-11"
            >
              Resume
            </Button>
          )}
          <Button onClick={onEdit} disabled={!!acting} className="max-md:h-11">
            Edit
          </Button>
          <Menu
            label="More automatic follow-up actions"
            disabled={!!acting}
            triggerClassName="relative md:h-9! md:w-9! before:absolute before:-inset-[5px] before:content-[''] md:before:hidden"
            items={more}
          />
        </div>
      )}
    </section>
  );
};

export default AutoFollowUpCard;
