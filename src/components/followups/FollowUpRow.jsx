import { useContext, useState } from "react";
import { FiSend, FiPause, FiPlay, FiCheck, FiX, FiCornerUpLeft, FiLoader } from "react-icons/fi";
import { toast } from "react-toastify";
import { markFollowUpRepliedApi, updateFollowUpStatusApi } from "../../utils/api.utils.js";
import { userContext } from "../../context/userContext.js";
import Avatar from "../common/Avatar.jsx";
import Badge from "../common/Badge.jsx";
import Button from "../common/Button.jsx";

const TOASTS = {
  snooze: "Follow-up stopped.",
  dismiss: "Follow-up stopped.",
  complete: "Marked as complete.",
  resume: "Follow-up resumed.",
  replied: "Marked as replied.",
};

const ageTone = (days) => {
  if (days >= 14) return "text-bad";
  if (days >= 10) return "text-warn";
  return "text-ink";
};

const IconAction = ({ icon: Icon, label, loading, disabled, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    title={label}
    className="flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink-3 transition-colors hover:border-line-strong hover:text-ink disabled:pointer-events-none disabled:opacity-45"
  >
    {loading ? <FiLoader size={13} className="animate-spin" /> : <Icon size={13} />}
  </button>
);

const FollowUpRow = ({ row, openCompose, handlegetFollowUpsApi }) => {
  const [loadingAction, setLoadingAction] = useState(null);
  const { demoMode } = useContext(userContext);

  const status = row.status;
  const isActing = loadingAction !== null;
  const recipient = row.to?.[0] || row.email || "";

  const handleAction = async (action) => {
    if (demoMode) {
      toast.info(`Demo mode — ${action} action is simulated.`);
      return;
    }
    if (!row.followUpId && !row.id) {
      toast.error("Follow-up ID missing.");
      return;
    }

    setLoadingAction(action);
    try {
      const followUpId = row.followUpId || row.id;
      if (action === "replied") await markFollowUpRepliedApi(followUpId);
      else await updateFollowUpStatusApi(followUpId, action);

      await handlegetFollowUpsApi();
      toast.success(TOASTS[action]);
    } catch (error) {
      console.error(error);
      toast.error(
        action === "replied"
          ? "Failed to mark as replied. Please try again."
          : `Failed to ${action} follow-up.`,
      );
    } finally {
      setLoadingAction(null);
    }
  };

  const iconAction = (action, icon, label) => (
    <IconAction
      icon={icon}
      label={label}
      loading={loadingAction === action}
      disabled={isActing}
      onClick={() => handleAction(action)}
    />
  );

  return (
    <div
      className={`grid grid-cols-[64px_1fr_auto] items-center gap-4 border-b border-line px-5 py-3.5 transition-colors last:border-b-0 hover:bg-paper ${
        status === "Completed" ? "opacity-60" : ""
      }`}
    >
      <div className="flex flex-col items-start">
        <span className={`font-mono text-[20px] font-medium leading-none tabular-nums ${ageTone(row.daysSince)}`}>
          {row.daysSince}d
        </span>
        <span className="mt-1 text-[11px] text-ink-3">since sent</span>
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={recipient} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate font-mono text-[12.5px] text-ink">{recipient}</p>
            {status === "Pending" && <Badge status="Pending" />}
            {status === "Stopped" && (
              <Badge tone="neutral">
                Stopped · {row.stoppedReason === "REPLIED" ? "replied" : "manual"}
              </Badge>
            )}
            {status === "Completed" && <Badge status="Completed" />}
          </div>
          <p className="mt-0.5 truncate text-[13.5px] font-medium text-ink">{row.subject}</p>
          <p className="mt-0.5 font-mono text-[11px] text-ink-3">
            {row.opens ?? 0} open{row.opens !== 1 ? "s" : ""} · first sent {row.sentAt?.split("T")[0]}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {status === "Pending" && (
          <>
            <Button variant="primary" size="sm" icon={FiSend} disabled={isActing} onClick={() => openCompose(row)}>
              Follow up
            </Button>
            {iconAction("snooze", FiPause, "Pause follow-up")}
            {iconAction("complete", FiCheck, "Mark complete")}
            {iconAction("dismiss", FiX, "Dismiss follow-up")}
          </>
        )}

        {status === "Stopped" && (
          <Button size="sm" icon={FiPlay} loading={loadingAction === "resume"} disabled={isActing} onClick={() => handleAction("resume")}>
            Resume
          </Button>
        )}

        {status !== "Completed" && (
          <Button
            size="sm"
            icon={FiCornerUpLeft}
            loading={loadingAction === "replied"}
            disabled={isActing}
            onClick={() => handleAction("replied")}
          >
            Mark as replied
          </Button>
        )}
      </div>
    </div>
  );
};

export default FollowUpRow;
