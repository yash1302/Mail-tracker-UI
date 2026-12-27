import { FiCornerUpLeft, FiInbox, FiMousePointer, FiRepeat, FiUser } from "react-icons/fi";
import Avatar from "./Avatar.jsx";
import EmailText from "./EmailText.jsx";
import Badge from "./Badge.jsx";
import Skeleton from "./Skeleton.jsx";
import EmptyState from "./EmptyState.jsx";
import { formatCount } from "../../utils/recipient.js";

// Fixed layout: column widths come from the header, so a long address
// truncates instead of widening the table. Secondary columns drop out as the
// container narrows (this table sits in a side-by-side panel on the dashboard
// and full width on Send emails).
const LAST_MESSAGE = "hidden @min-[600px]:table-cell";
const ACTIVITY = "hidden @min-[880px]:table-cell";
const DATE = "hidden @min-[460px]:table-cell";

const COLUMNS = [
  ["Recipient", ""],
  ["Last message", LAST_MESSAGE],
  ["Activity", `w-[136px] ${ACTIVITY}`],
  ["Date", `w-[112px] ${DATE}`],
  ["Status", "w-[136px]"],
];

const Count = ({ icon: Icon, value, label }) => (
  <span title={label} className="inline-flex items-center gap-1 font-mono text-[11.5px] text-ink-2">
    <Icon size={12} className="text-ink-3" />
    {formatCount(value)}
  </span>
);

const SkeletonRow = () => (
  <tr className="border-b border-line">
    <td className="px-4 py-3">
      <div className="flex items-center gap-2.5">
        <Skeleton className="h-7 w-7 shrink-0 rounded-md" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-2.5 w-32" />
        </div>
      </div>
    </td>
    <td className={`px-4 py-3 ${LAST_MESSAGE}`}><Skeleton className="h-3 w-40 max-w-full" /></td>
    <td className={`px-4 py-3 ${ACTIVITY}`}><Skeleton className="h-3 w-20" /></td>
    <td className={`px-4 py-3 ${DATE}`}><Skeleton className="h-3 w-16" /></td>
    <td className="px-4 py-3"><Skeleton className="h-5 w-14" /></td>
  </tr>
);

// Phones: stacked rows instead of the table, like a mail app's inbox. Line 1
// the name with the status at the right, line 2 the address (cut in the
// middle) and the date, then up to 2 lines of the last message. The whole row
// opens the conversation and lights up while pressed.
const PhoneSkeletonRow = () => (
  <li className="flex items-start gap-3 border-b border-line px-4 py-3 last:border-b-0">
    <Skeleton className="h-7 w-7 shrink-0 rounded-md" />
    <div className="flex min-w-0 flex-1 flex-col gap-2 pt-0.5">
      <Skeleton className="h-3.5 w-32 max-w-full" />
      <Skeleton className="h-3 w-44 max-w-full" />
      <Skeleton className="h-3 w-56 max-w-full" />
    </div>
  </li>
);

const PhoneRow = ({ row, onOpen }) => {
  const hasReplies = row.isReplied || row.replies > 0;
  const message = row.subject || row.preview;
  return (
    <li className="border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={() => onOpen(row)}
        className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors duration-100 active:bg-paper"
      >
        <Avatar name={row.name} size="sm" fallback={<FiUser size={13} aria-hidden="true" />} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-start gap-2">
            {/* The name falls back to the address when nothing better is known. */}
            <span
              dir="auto"
              className="flex min-w-0 flex-1 text-[14px] font-medium leading-5 text-ink"
            >
              {row.name?.includes("@") ? (
                <EmailText email={row.name} />
              ) : (
                // Up to 2 lines: the company name is what tells rows apart.
                <span className="line-clamp-2 [overflow-wrap:anywhere]">
                  {row.name || "Unknown recipient"}
                </span>
              )}
            </span>
            <span className="flex shrink-0 items-center gap-1">
              <Badge status={row.status} />
              {row.clicksCount > 0 && !row.isReplied && row.status !== "Clicked" && (
                <Badge tone="accent">Clicked</Badge>
              )}
            </span>
          </span>
          <span className="flex min-w-0 items-center gap-1.5 text-[12px] text-ink-3">
            {row.email && (
              <span className="flex min-w-0 font-mono text-[11.5px]">
                <EmailText email={row.email} />
              </span>
            )}
            {row.email && row.date && <span aria-hidden="true" className="shrink-0">·</span>}
            {row.date && <span className="shrink-0 whitespace-nowrap font-mono text-[11.5px]">{row.date}</span>}
          </span>
          {message && (
            <span
              dir="auto"
              className="line-clamp-2 text-[13px] text-ink-2 [overflow-wrap:anywhere]"
            >
              {message}
            </span>
          )}
          {(row.clicksCount > 0 || hasReplies || row.followUpCount > 0) && (
            <span className="mt-0.5 flex items-center gap-3">
              {row.clicksCount > 0 && (
                <Count icon={FiMousePointer} value={row.clicksCount} label="Link clicks" />
              )}
              {hasReplies && (
                <Count icon={FiCornerUpLeft} value={row.replies || 1} label="Replies recorded" />
              )}
              {row.followUpCount > 0 && (
                <Count icon={FiRepeat} value={row.followUpCount} label="Follow-ups sent" />
              )}
            </span>
          )}
        </span>
      </button>
    </li>
  );
};

// phoneLimit caps the phone rows (below md) for previews like the Dashboard's;
// the desktop table always shows every row.
const OutreachTable = ({
  recentOutreachPreview,
  setViewMail,
  isLoading = false,
  footer = null,
  phoneLimit,
}) => {
  if (!isLoading && recentOutreachPreview.length === 0) {
    return (
      <EmptyState
        icon={FiInbox}
        title="No outreach yet"
        description="Applications you send will show up here with their clicks and replies."
      />
    );
  }

  return (
    <div className="@container h-full overflow-y-auto">
      <ul className="md:hidden">
        {isLoading
          ? Array.from({ length: phoneLimit ?? 6 }).map((_, i) => <PhoneSkeletonRow key={i} />)
          : recentOutreachPreview.slice(0, phoneLimit).map((row, i) => (
              <PhoneRow key={row.threadId || i} row={row} onOpen={setViewMail} />
            ))}
      </ul>
      <table className="w-full table-fixed border-collapse text-[13px] max-md:hidden">
        <thead className="sticky top-0 z-[1] bg-surface">
          <tr className="border-b border-line">
            {COLUMNS.map(([h, className]) => (
              <th key={h} className={`label-caps px-4 py-2.5 text-left font-medium ${className}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isLoading &&
            Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}

          {!isLoading &&
            recentOutreachPreview.map((row, i) => {
              const hasReplies = row.isReplied || row.replies > 0;
              const message = row.subject || row.preview;
              return (
                <tr
                  key={row.threadId || i}
                  onClick={() => setViewMail(row)}
                  className="cursor-pointer border-b border-line transition-colors last:border-b-0 hover:bg-paper"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={row.name} size="sm" />
                      <div className="min-w-0">
                        <p dir="auto" className="truncate font-medium text-ink" title={row.name}>
                          {row.name}
                        </p>
                        <p className="truncate font-mono text-[11px] text-ink-3" title={row.email}>
                          {row.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className={`px-4 py-3 ${LAST_MESSAGE}`}>
                    <p dir="auto" className="truncate text-ink-2" title={message}>
                      {message}
                    </p>
                  </td>
                  <td className={`px-4 py-3 ${ACTIVITY}`}>
                    <div className="flex items-center gap-3">
                      <Count icon={FiMousePointer} value={row.clicksCount || 0} label="Link clicks" />
                      {hasReplies && (
                        <Count icon={FiCornerUpLeft} value={row.replies || 1} label="Replies recorded" />
                      )}
                      {row.followUpCount > 0 && (
                        <Count icon={FiRepeat} value={row.followUpCount} label="Follow-ups sent" />
                      )}
                    </div>
                  </td>
                  <td className={`whitespace-nowrap px-4 py-3 font-mono text-[11.5px] text-ink-3 ${DATE}`}>
                    {row.date || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge status={row.status} />
                      {/* The status may already say "Clicked" (Send emails). */}
                      {row.clicksCount > 0 && !row.isReplied && row.status !== "Clicked" && (
                        <Badge tone="accent">Clicked</Badge>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
      {!isLoading && footer}
    </div>
  );
};

export default OutreachTable;
