import { FiCornerUpLeft, FiInbox, FiMousePointer, FiRepeat } from "react-icons/fi";
import Avatar from "./Avatar.jsx";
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

const OutreachTable = ({ recentOutreachPreview, setViewMail, isLoading = false, footer = null }) => {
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
      <table className="w-full table-fixed border-collapse text-[13px]">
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
