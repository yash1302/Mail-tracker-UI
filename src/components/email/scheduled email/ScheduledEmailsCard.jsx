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
import Menu from "../../common/Menu.jsx";
import EmailText from "../../common/EmailText.jsx";
import EmptyState from "../../common/EmptyState.jsx";
import ShowMore, { PAGE_SIZE } from "../../common/ShowMore.jsx";
import { formatCount } from "../../../utils/recipient.js";
import EditScheduledEmailModal from "./EditScheduledEmailModal.jsx";
import useBackClose from "../../../hooks/useBackClose.js";
import { useDevScheduled } from "../../../dev/scheduledFixtures.js";
import ScheduledDataToggle from "../../../dev/ScheduledDataToggle.jsx";

const FILTERS = ["All", ...SCHEDULE_STATUSES];
// Fixed layout: widths come from the header so long recipient lists and
// subjects truncate instead of pushing Edit/Cancel off the row.
const SEND_AT = "hidden @min-[640px]:table-cell";
const CELL_CLASSES = ["", "", SEND_AT, "", ""];
const COLUMNS = [
  ["Recipients", ""],
  ["Subject", ""],
  ["Send at", `w-[188px] ${SEND_AT}`],
  ["Status", "w-[176px]"],
  ["", "w-[104px]"],
];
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
      {CELL_CLASSES.map((className, j) => (
        <td key={j} className={`px-4 py-4 ${className}`}>
          <Skeleton className="h-3 w-3/4" />
        </td>
      ))}
    </tr>
  ));

// Failed and skipped recipients, or the send error, in one line of text.
const errorTextOf = (email) => {
  const failedRecipients = (email.results || []).filter((r) => !r.success && !r.skipped);
  const skippedRecipients = (email.results || []).filter((r) => r.skipped);
  return (
    email.lastError ||
    [
      failedRecipients.length &&
        `Failed for: ${failedRecipients.map((r) => r.recipient).join(", ")}`,
      skippedRecipients.length &&
        `Skipped (missing values): ${skippedRecipients.map((r) => r.recipient).join(", ")}`,
    ]
      .filter(Boolean)
      .join(" · ")
  );
};

// Phones: "Dec 28, 9:00 AM" (the year only when it isn't this year).
const shortWhen = (date) => {
  const d = new Date(date);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    ...(d.getFullYear() !== new Date().getFullYear() && { year: "numeric" }),
    hour: "numeric",
    minute: "2-digit",
  });
};

// Phones: stacked rows instead of the table (handoff fix 4). Line 1 the subject,
// line 2 who and when, then any error; the status badge at the right of line 1
// and ••• (Edit, Cancel email) at the right end. A row that can still be edited opens the edit dialog.
const PhoneSkeletonRow = () => (
  <li className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <Skeleton className="h-3.5 w-44 max-w-full" />
      <Skeleton className="h-3 w-32 max-w-full" />
    </div>
    <Skeleton className="h-5 w-16" />
  </li>
);

const PhoneRow = ({ email, onEdit, onCancel }) => {
  const isEditable = email.status === "Scheduled";
  const errorText = errorTextOf(email);
  const files = email.attachments?.length || 0;
  const Main = isEditable ? "button" : "div";
  return (
    <li className="flex items-center gap-2 border-b border-line transition-colors duration-100 last:border-b-0 has-[>button:first-child:active]:bg-paper">
      <Main
        {...(isEditable && { type: "button", onClick: () => onEdit(email) })}
        className={`grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 py-3 pl-4 text-left ${
          isEditable ? "" : "pr-4"
        }`}
      >
        <span
          dir="auto"
          className="line-clamp-2 text-[14px] font-medium text-ink [overflow-wrap:anywhere]"
        >
          {email.subject || <span className="font-normal text-ink-3">(no subject)</span>}
        </span>
        <Badge tone={STATUS_TONE[email.status]} className="mt-px">
          {statusLabel(email.status)}
        </Badge>
        <span className="col-span-2 flex min-w-0 items-center gap-1.5 text-[12.5px] text-ink-3">
          {email.to.length === 1 ? (
            <span className="flex min-w-0 font-mono text-[12px]">
              <EmailText email={email.to[0]} />
            </span>
          ) : (
            <span className="shrink-0">
              {email.to.length ? `${formatCount(email.to.length)} recipients` : "No recipients"}
            </span>
          )}
          <span aria-hidden="true" className="shrink-0">·</span>
          <span className="shrink-0 whitespace-nowrap">{shortWhen(email.sentAt || email.scheduledAt)}</span>
          {files > 0 && (
            <span className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[11.5px]">
              <FiPaperclip size={11} aria-hidden="true" />
              <span className="sr-only">Attachments:</span>
              {files}
            </span>
          )}
        </span>
        {errorText && (
          <span className="col-span-2 flex items-start gap-1 text-[12px] text-bad">
            <FiAlertCircle size={11} className="mt-[3px] shrink-0" />
            <span className="line-clamp-2 [overflow-wrap:anywhere]">{errorText}</span>
          </span>
        )}
      </Main>
      {isEditable && (
        <div className="shrink-0 pr-3">
          <Menu
            label="Scheduled email actions"
            items={[
              { label: "Edit", icon: FiEdit3, onSelect: () => onEdit(email) },
              { label: "Cancel email", icon: FiSlash, tone: "bad", onSelect: () => onCancel(email) },
            ]}
          />
        </div>
      )}
    </li>
  );
};

const FullRow = ({ children }) => (
  <tr>
    <td colSpan={COLUMNS.length}>{children}</td>
  </tr>
);

const ScheduledEmailsCard = () => {
  const { accounts, demoMode } = useContext(userContext);
  const [realEmails, setEmails] = useState([]);
  // Dev-only: ?scheduled=sample|one|empty swaps the list (demo mode has none).
  const emails = useDevScheduled(realEmails);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("All");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [editing, setEditing] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  // Phone Back closes the cancel question (the edit dialog handles its own).
  useBackClose(cancelTarget ? 1 : 0, () => setCancelTarget(null));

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
    if (demoMode) {
      toast.info("Demo mode — scheduled emails can't be cancelled.");
      setCancelTarget(null);
      return;
    }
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

  const errorState = error && (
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
  );

  const emptyState = (
    <EmptyState
      icon={FiClock}
      title={emails.length ? `No ${statusLabel(filter).toLowerCase()} emails` : "Nothing scheduled"}
      description={
        emails.length
          ? "Try a different filter."
          : "Use Schedule in Compose to send an email later."
      }
    />
  );

  const renderPhoneBody = () => {
    if (isLoading)
      return <ul>{Array.from({ length: 5 }).map((_, i) => <PhoneSkeletonRow key={i} />)}</ul>;
    if (error) return errorState;
    if (!filtered.length) return emptyState;
    return (
      <ul>
        {filtered.slice(0, limit).map((email) => (
          <PhoneRow key={email.id} email={email} onEdit={setEditing} onCancel={setCancelTarget} />
        ))}
      </ul>
    );
  };

  const renderBody = () => {
    if (isLoading) return <ShimmerRows />;

    if (error) return <FullRow>{errorState}</FullRow>;

    if (!filtered.length) return <FullRow>{emptyState}</FullRow>;

    return filtered.slice(0, limit).map((email) => {
      const isEditable = email.status === "Scheduled";
      const errorText = errorTextOf(email);

      return (
        <tr key={email.id} className="border-b border-line transition-colors hover:bg-paper">
          <td className="px-4 py-3">
            <p
              className="truncate font-mono text-[12px] text-ink"
              title={email.to.length > 1 ? email.to.join("\n") : email.to[0]}
            >
              {email.to.join(", ")}
            </p>
            {email.to.length > 1 && (
              <p className="text-[12px] text-ink-3">{formatCount(email.to.length)} recipients</p>
            )}
          </td>
          <td className="px-4 py-3">
            <p dir="auto" className="truncate text-[13px] font-medium text-ink" title={email.subject}>
              {email.subject || "(no subject)"}
            </p>
            <p className="flex items-center gap-1.5 text-[12px] text-ink-3">
              {email.attachments?.length > 0 && (
                <span className="inline-flex shrink-0 items-center gap-0.5 font-mono">
                  <FiPaperclip size={11} />
                  {email.attachments.length}
                </span>
              )}
              <span dir="auto" className="min-w-0 truncate" title={email.bodyPreview}>
                {email.bodyPreview}
              </span>
            </p>
          </td>
          <td className={`whitespace-nowrap px-4 py-3 font-mono text-[12px] text-ink-2 ${SEND_AT}`}>
            {formatScheduledAt(email.sentAt || email.scheduledAt)}
          </td>
          <td className="px-4 py-3">
            <Badge tone={STATUS_TONE[email.status]}>{statusLabel(email.status)}</Badge>
            {errorText && (
              <p
                title={errorText}
                className="mt-1 flex items-center gap-1 text-[12px] text-bad"
              >
                <FiAlertCircle size={11} className="shrink-0" />
                <span className="min-w-0 truncate">{errorText}</span>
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
      {/* Phones: one row, the filters scroll sideways to the card's edge, both ends fade
          (the padding lets the first and last chip clear the fade) and Refresh is icon-only. */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 max-md:flex-nowrap max-md:gap-2 max-md:pr-3">
        <div className="flex flex-wrap items-center gap-1 max-md:-my-1 max-md:min-w-0 max-md:flex-1 max-md:flex-nowrap max-md:-ml-4 max-md:overflow-x-auto max-md:py-1 max-md:pl-4 max-md:pr-6 max-md:[scrollbar-width:none] max-md:[mask-image:linear-gradient(to_right,transparent,black_16px,black_calc(100%-24px),transparent)]">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => {
                setFilter(f);
                setLimit(PAGE_SIZE);
              }}
              aria-pressed={filter === f}
              className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] transition-colors max-md:h-9 max-md:shrink-0 max-md:whitespace-nowrap ${
                filter === f
                  ? "bg-ink font-medium text-white"
                  : "text-ink-2 hover:bg-paper-2 hover:text-ink max-md:active:bg-paper-2"
              }`}
            >
              {statusLabel(f)}
              <span className={`font-mono text-[11px] ${filter === f ? "text-white/70" : "text-ink-3"}`}>
                {formatCount(countFor(f))}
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
          aria-label="Refresh"
          className="max-md:h-9 max-md:w-9 max-md:justify-center max-md:px-0"
        >
          <span className="max-md:hidden">Refresh</span>
        </Button>
      </div>

      <div className="@container flex-1 overflow-y-auto">
        <div className="md:hidden">{renderPhoneBody()}</div>
        <table className="w-full table-fixed border-collapse max-md:hidden">
          <thead className="sticky top-0 z-[1] bg-surface">
            <tr className="border-b border-line">
              {COLUMNS.map(([h, className]) => (
                <th key={h} className={`label-caps px-4 py-2.5 text-left font-medium ${className}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </table>
        {!isLoading && !error && (
          <ShowMore shown={limit} total={filtered.length} onMore={() => setLimit((n) => n + PAGE_SIZE)} />
        )}
      </div>

      {editing && (
        <EditScheduledEmailModal
          email={editing}
          onClose={() => setEditing(null)}
          demoMode={demoMode}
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

      {import.meta.env.DEV && <ScheduledDataToggle />}
    </div>
  );
};

export default ScheduledEmailsCard;
