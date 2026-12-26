import { FiCornerUpLeft, FiInbox, FiMousePointer, FiRepeat } from "react-icons/fi";
import Avatar from "./Avatar.jsx";
import Badge from "./Badge.jsx";
import Skeleton from "./Skeleton.jsx";
import EmptyState from "./EmptyState.jsx";

const COLUMNS = ["Recipient", "Last message", "Activity", "Date", "Status"];

const Count = ({ icon: Icon, value, label }) => (
  <span title={label} className="inline-flex items-center gap-1 font-mono text-[11.5px] text-ink-2">
    <Icon size={12} className="text-ink-3" />
    {value}
  </span>
);

const SkeletonRow = () => (
  <tr className="border-b border-line">
    <td className="px-4 py-3">
      <div className="flex items-center gap-2.5">
        <Skeleton className="h-7 w-7 rounded-md" />
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-2.5 w-32" />
        </div>
      </div>
    </td>
    <td className="px-4 py-3"><Skeleton className="h-3 w-40" /></td>
    <td className="px-4 py-3"><Skeleton className="h-3 w-20" /></td>
    <td className="px-4 py-3"><Skeleton className="h-3 w-16" /></td>
    <td className="px-4 py-3"><Skeleton className="h-5 w-14" /></td>
  </tr>
);

const OutreachTable = ({ recentOutreachPreview, setViewMail, isLoading = false }) => {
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
    <div className="h-full overflow-y-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead className="sticky top-0 z-[1] bg-surface">
          <tr className="border-b border-line">
            {COLUMNS.map((h) => (
              <th key={h} className="label-caps px-4 py-2.5 text-left font-medium">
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
                        <p className="truncate font-medium text-ink">{row.name}</p>
                        <p className="truncate font-mono text-[11px] text-ink-3">{row.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="max-w-[260px] px-4 py-3">
                    <p className="truncate text-ink-2">{row.subject || row.preview}</p>
                  </td>
                  <td className="px-4 py-3">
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
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[11.5px] text-ink-3">
                    {row.date}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Badge status={row.status} />
                      {row.clicksCount > 0 && !row.isReplied && (
                        <Badge tone="accent">Clicked</Badge>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
};

export default OutreachTable;
