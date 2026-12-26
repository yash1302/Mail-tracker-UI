import { useCallback, useContext, useEffect, useState } from "react";
import { FiClock, FiEdit3, FiPaperclip, FiRefreshCw, FiSlash, FiAlertCircle } from "react-icons/fi";
import { toast } from "react-toastify";
import { userContext } from "../../../context/userContext.js";
import { cancelScheduledEmailApi, getScheduledEmailsApi } from "../../../utils/api.utils.js";
import { SCHEDULE_STATUSES, formatScheduledAt } from "../../../utils/scheduleUtils.js";
import ConfirmDialog from "../../common/ConfirmDialog.jsx";
import Button from "../../common/Button.jsx";
import Badge from "../../common/Badge.jsx";
import Skeleton from "../../common/Skeleton.jsx";
import EmptyState from "../../common/EmptyState.jsx";
import EditScheduledEmailModal from "./EditScheduledEmailModal.jsx";

const FILTERS = ["All", ...SCHEDULE_STATUSES];
const COLUMNS = ["Recipients", "Subject", "Send at", "Status", ""];
const STATUS_TONE = {
  Scheduled: "info",
  Processing: "warn",
  Sent: "ok",
  PartiallySent: "warn",
  Failed: "bad",
  Cancelled: "neutral",
};
const statusLabel = (status) => (status === "PartiallySent" ? "Partially sent" : status);

const ShimmerRows = () =>
  Array.from({ length: 5 }).map((_, i) => (
    <tr key={i} className="border-b border-line">
      {COLUMNS.map((_, j) => (
        <td key={j} className="px-4 py-4">
          <Skeleton className="h-3 w-3/4" />
        </td>
      ))}
    </tr>
  ));

const FullRow = ({ children }) => (
  <tr>
    <td colSpan={COLUMNS.length}>{children}</td>
  </tr>
);

const ScheduledEmailsCard = () => {
  const { accounts, demoMode } = useContext(userContext);
  const [emails, setEmails] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const gmailAccountId = accounts?.[0]?.gmailAccountId;

  const fetchScheduled = useCallback(async () => {
    if (demoMode || !gmailAccountId) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await getScheduledEmailsApi({ gmailAccountId });
      setEmails(result.data || []);
    } catch (err) {
      setError(typeof err === "string" ? err : "Failed to load scheduled emails");
    } finally {
      setIsLoading(false);
    }
  }, [demoMode, gmailAccountId]);

  useEffect(() => {
    fetchScheduled();
  }, [fetchScheduled]);

  const replaceEmail = (updated) =>
    setEmails((list) => list.map((e) => (e.id === updated.id ? updated : e)));

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const result = await cancelScheduledEmailApi(cancelTarget.id);
      replaceEmail(result.data);
      toast.success("Scheduled email cancelled");
      setCancelTarget(null);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Failed to cancel email");
      fetchScheduled();
    } finally {
      setCancelling(false);
    }
  };

  const filtered =
    filter === "All" ? emails : emails.filter((e) => e.status === filter);

  const countFor = (status) =>
    status === "All"
      ? emails.length
      : emails.filter((e) => e.status === status).length;

  const renderBody = () => {
    if (isLoading) return <ShimmerRows />;

    if (error)
      return (
        <FullRow>
          <EmptyState
            icon={FiAlertCircle}
            title="Couldn't load scheduled emails"
            description={error}
            action={
              <Button icon={FiRefreshCw} onClick={fetchScheduled}>
                Try again
              </Button>
            }
          />
        </FullRow>
      );

    if (!filtered.length)
      return (
        <FullRow>
          <EmptyState
            icon={FiClock}
            title={emails.length ? `No ${statusLabel(filter).toLowerCase()} emails` : "Nothing scheduled"}
            description={
              emails.length
                ? "Try a different filter."
                : "Use Schedule in Compose to send an email later."
            }
          />
        </FullRow>
      );

    return filtered.map((email) => {
      const isEditable = email.status === "Scheduled";
      const failedRecipients = (email.results || []).filter((r) => !r.success && !r.skipped);
      const skippedRecipients = (email.results || []).filter((r) => r.skipped);
      const errorText =
        email.lastError ||
        [
          failedRecipients.length &&
            `Failed for: ${failedRecipients.map((r) => r.recipient).join(", ")}`,
          skippedRecipients.length &&
            `Skipped (missing values): ${skippedRecipients.map((r) => r.recipient).join(", ")}`,
        ]
          .filter(Boolean)
          .join(" · ");

      return (
        <tr key={email.id} className="border-b border-line transition-colors hover:bg-paper">
          <td className="max-w-56 px-4 py-3">
            <p className="truncate font-mono text-[12px] text-ink">{email.to.join(", ")}</p>
            {email.to.length > 1 && (
              <p className="text-[12px] text-ink-3">{email.to.length} recipients</p>
            )}
          </td>
          <td className="max-w-72 px-4 py-3">
            <p className="truncate text-[13px] font-medium text-ink">
              {email.subject || "(no subject)"}
            </p>
            <p className="flex items-center gap-1.5 truncate text-[12px] text-ink-3">
              {email.attachments?.length > 0 && (
                <span className="inline-flex items-center gap-0.5 font-mono">
                  <FiPaperclip size={11} />
                  {email.attachments.length}
                </span>
              )}
              {email.bodyPreview}
            </p>
          </td>
          <td className="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-ink-2">
            {formatScheduledAt(email.sentAt || email.scheduledAt)}
          </td>
          <td className="px-4 py-3">
            <Badge tone={STATUS_TONE[email.status]}>{statusLabel(email.status)}</Badge>
            {errorText && (
              <p
                title={errorText}
                className="mt-1 flex max-w-52 items-center gap-1 truncate text-[12px] text-bad"
              >
                <FiAlertCircle size={11} className="shrink-0" />
                {errorText}
              </p>
            )}
          </td>
          <td className="px-4 py-3">
            {isEditable && (
              <div className="flex items-center justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  icon={FiEdit3}
                  onClick={() => setEditing(email)}
                  aria-label="Edit scheduled email"
                  title="Edit"
                />
                <Button
                  variant="danger-ghost"
                  size="icon"
                  icon={FiSlash}
                  onClick={() => setCancelTarget(email)}
                  aria-label="Cancel scheduled email"
                  title="Cancel"
                />
              </div>
            )}
          </td>
        </tr>
      );
    });
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex flex-wrap items-center gap-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] transition-colors ${
                filter === f
                  ? "bg-ink font-medium text-white"
                  : "text-ink-2 hover:bg-paper-2 hover:text-ink"
              }`}
            >
              {statusLabel(f)}
              <span className={`font-mono text-[11px] ${filter === f ? "text-white/70" : "text-ink-3"}`}>
                {countFor(f)}
              </span>
            </button>
          ))}
        </div>
        <Button
          size="sm"
          icon={FiRefreshCw}
          onClick={fetchScheduled}
          loading={isLoading}
          disabled={demoMode}
        >
          Refresh
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-[1] bg-surface">
            <tr className="border-b border-line">
              {COLUMNS.map((h) => (
                <th key={h} className="label-caps px-4 py-2.5 text-left font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </table>
      </div>

      {editing && (
        <EditScheduledEmailModal
          email={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            replaceEmail(updated);
            setEditing(null);
          }}
        />
      )}

      {cancelTarget && (
        <ConfirmDialog
          title="Cancel scheduled email?"
          message={`“${cancelTarget.subject || "(no subject)"}” will not be sent. This can’t be undone.`}
          confirmLabel="Cancel email"
          cancelLabel="Keep it"
          danger
          loading={cancelling}
          onConfirm={handleCancel}
          onClose={() => setCancelTarget(null)}
        />
      )}
    </div>
  );
};

export default ScheduledEmailsCard;
