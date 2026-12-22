import { useCallback, useContext, useEffect, useState } from "react";
import {
  FiClock,
  FiEdit3,
  FiPaperclip,
  FiRefreshCw,
  FiSlash,
  FiAlertCircle,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { userContext } from "../../../context/userContext.js";
import {
  cancelScheduledEmailApi,
  getScheduledEmailsApi,
} from "../../../utils/api.utils.js";
import {
  SCHEDULE_STATUSES,
  SCHEDULE_STATUS_CONFIG,
  formatScheduledAt,
} from "../../../utils/scheduleUtils.js";
import StatusBadge from "../sent email/StatusBadge.jsx";
import Modal from "../../common/Modal.jsx";
import EditScheduledEmailModal from "./EditScheduledEmailModal.jsx";

const FILTERS = ["All", ...SCHEDULE_STATUSES];
const COLUMNS = ["Recipients", "Subject", "Send At", "Status", ""];

const ShimmerRows = () =>
  Array.from({ length: 5 }).map((_, i) => (
    <tr key={i} className="border-b border-slate-50 animate-pulse">
      {COLUMNS.map((_, j) => (
        <td key={j} className="px-[18px] py-[16px]">
          <div className="h-[12px] bg-slate-100 rounded w-3/4" />
        </td>
      ))}
    </tr>
  ));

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
        <tr>
          <td colSpan={COLUMNS.length} className="py-[50px] text-center">
            <p className="text-[13px] text-red-500 mb-[10px]">{error}</p>
            <button
              onClick={fetchScheduled}
              className="text-[12.5px] font-semibold text-indigo-500 hover:text-indigo-600 cursor-pointer"
            >
              Try again
            </button>
          </td>
        </tr>
      );

    if (!filtered.length)
      return (
        <tr>
          <td colSpan={COLUMNS.length} className="py-[50px] text-center">
            <div className="flex flex-col items-center gap-[8px]">
              <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-400 flex items-center justify-center">
                <FiClock size={18} />
              </div>
              <p className="text-[13.5px] font-semibold text-slate-700">
                {emails.length ? `No ${filter} emails` : "No scheduled emails yet"}
              </p>
              <p className="text-[12px] text-slate-400">
                {emails.length
                  ? "Try a different filter."
                  : "Use “Schedule” in Compose Email to send later."}
              </p>
            </div>
          </td>
        </tr>
      );

    return filtered.map((email) => {
      const isEditable = email.status === "Scheduled";
      const failedRecipients = (email.results || []).filter((r) => !r.success);
      const errorText =
        email.lastError ||
        (failedRecipients.length &&
          `Failed for: ${failedRecipients.map((r) => r.recipient).join(", ")}`);

      return (
        <tr
          key={email.id}
          className="border-b border-slate-50 hover:bg-slate-50/60 transition"
        >
          <td className="px-[18px] py-[14px] max-w-[220px]">
            <p className="text-[13px] font-semibold text-slate-800 truncate">
              {email.to.join(", ")}
            </p>
            {email.to.length > 1 && (
              <p className="text-[11px] text-slate-400">
                {email.to.length} recipients
              </p>
            )}
          </td>
          <td className="px-[18px] py-[14px] max-w-[280px]">
            <p className="text-[13px] text-slate-700 truncate">
              {email.subject || "(no subject)"}
            </p>
            <p className="text-[11.5px] text-slate-400 truncate flex items-center gap-[5px]">
              {email.attachments?.length > 0 && (
                <span className="inline-flex items-center gap-[2px]">
                  <FiPaperclip size={10} />
                  {email.attachments.length}
                </span>
              )}
              {email.bodyPreview}
            </p>
          </td>
          <td className="px-[18px] py-[14px] whitespace-nowrap text-[12.5px] text-slate-600">
            {formatScheduledAt(email.sentAt || email.scheduledAt)}
          </td>
          <td className="px-[18px] py-[14px]">
            <StatusBadge status={email.status} config={SCHEDULE_STATUS_CONFIG} />
            {errorText && (
              <p
                title={errorText}
                className="mt-[4px] flex items-center gap-[4px] text-[11px] text-red-500 max-w-[200px] truncate"
              >
                <FiAlertCircle size={10} className="shrink-0" />
                {errorText}
              </p>
            )}
          </td>
          <td className="px-[18px] py-[14px]">
            {isEditable && (
              <div className="flex items-center justify-end gap-[4px]">
                <button
                  onClick={() => setEditing(email)}
                  aria-label="Edit scheduled email"
                  title="Edit"
                  className="p-[7px] rounded-md text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 cursor-pointer transition"
                >
                  <FiEdit3 size={14} />
                </button>
                <button
                  onClick={() => setCancelTarget(email)}
                  aria-label="Cancel scheduled email"
                  title="Cancel"
                  className="p-[7px] rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer transition"
                >
                  <FiSlash size={14} />
                </button>
              </div>
            )}
          </td>
        </tr>
      );
    });
  };

  return (
    <div className="animate-fadeUp bg-white rounded-[14px] border border-slate-100 overflow-hidden flex flex-col h-full shadow-sm">
      <div className="px-[20px] py-[14px] border-b border-slate-100 flex items-center justify-between gap-[12px] flex-wrap">
        <div className="flex items-center gap-[6px] flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-[11px] py-[5px] rounded-full text-[12px] font-semibold border transition cursor-pointer ${
                filter === f
                  ? "bg-indigo-500 border-indigo-500 text-white"
                  : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
              }`}
            >
              {f === "PartiallySent" ? "Partially Sent" : f}
              <span className="ml-[5px] opacity-70">{countFor(f)}</span>
            </button>
          ))}
        </div>
        <button
          onClick={fetchScheduled}
          disabled={isLoading || demoMode}
          className="flex items-center gap-[6px] px-[12px] py-[6px] rounded-[9px] text-[12px] font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiRefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 bg-[#fafafa]">
            <tr className="border-b border-slate-100">
              {COLUMNS.map((h) => (
                <th
                  key={h}
                  className="text-left px-[18px] py-[10px] text-[10.5px] font-bold text-slate-400 uppercase tracking-[0.05em]"
                >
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
        <Modal onClose={() => !cancelling && setCancelTarget(null)} width="420px">
          <div className="px-[22px] py-[20px]">
            <h3 className="text-[15px] font-bold text-slate-900 mb-[6px]">
              Cancel scheduled email?
            </h3>
            <p className="text-[13px] text-slate-500">
              “{cancelTarget.subject || "(no subject)"}” will not be sent. This
              can’t be undone.
            </p>
          </div>
          <div className="flex justify-end gap-[8px] px-[22px] py-[14px] border-t border-slate-100 bg-slate-50">
            <button
              onClick={() => setCancelTarget(null)}
              disabled={cancelling}
              className="px-[16px] py-[8px] text-[13px] font-medium border border-slate-200 rounded-[10px] text-slate-600 hover:bg-white cursor-pointer disabled:opacity-50"
            >
              Keep it
            </button>
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="flex items-center gap-[6px] px-[16px] py-[8px] text-[13px] font-semibold rounded-[10px] bg-red-500 text-white hover:bg-red-600 cursor-pointer disabled:opacity-60"
            >
              {cancelling && <FiRefreshCw size={13} className="animate-spin" />}
              Cancel Email
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ScheduledEmailsCard;
