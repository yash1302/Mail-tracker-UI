import { useContext, useState } from "react";
import { FiSearch, FiCheck, FiRefreshCw } from "react-icons/fi";
import { toast } from "react-toastify";
import FilterTabs from "./FilterTabs.jsx";
import FollowUpRow from "./FollowUpRow.jsx";
import { userContext } from "../../context/userContext.js";
import EmailDetailModal from "../modals/EmailDetailModal.jsx";
import Button from "../common/Button.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import { Input } from "../common/Field.jsx";

const SkeletonRow = () => (
  <div className="grid grid-cols-[64px_1fr_auto] items-center gap-4 border-b border-line px-5 py-4">
    <Skeleton className="h-5 w-10" />
    <div className="flex items-center gap-3">
      <Skeleton className="h-8 w-8 rounded-md" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton className="h-3 w-1/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
    <Skeleton className="h-7 w-48" />
  </div>
);

const FollowUpQueue = ({
  counts,
  queue,
  handlegetFollowUpsApi,
  isLoadingQueue = false,
}) => {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { demoMode } = useContext(userContext);
  const [viewMail, setViewMail] = useState(null);
  const [forceCompose, setForceCompose] = useState(false);

  const openCompose = (row) => {
    setViewMail({
      threadId: row.threadId,
      followUpId: row.followUpId || row.id,
      gmailUrl: row.gmailUrl,
      isReplied: row.isReplied,
      subject: row.subject,
      email: row.to?.[0] || row.email,
      name:
        row.name ??
        (row.to?.[0] || row.email || "")
          .split("@")[0]
          .replace(/[._]/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase()),

      messages: [
        {
          id: row.messageId,
          type: "initial",
          direction: "outgoing",
          subject: row.subject,
          htmlBody: row.htmlBody || "",
          sentAt: row.sentAt || new Date(),
        },
      ],

      status: "Pending",
    });

    setForceCompose(true);
  };

  const visible = queue.filter((x) => {
    const matchF =
      filter === "All" ||
      (filter === "Pending" && x.status === "Pending") ||
      (filter === "Snoozed" && x.status === "Stopped") ||
      (filter === "Completed" && x.status === "Completed");

    const q = search.toLowerCase();

    const email = x.to?.[0] || x.email || "";
    const subject = x.subject || "";

    return (
      matchF &&
      (email.toLowerCase().includes(q) || subject.toLowerCase().includes(q))
    );
  });

  const handleRefresh = async () => {
    if (demoMode) {
      toast.info("Demo mode — data is simulated.");
      return;
    }
    setIsRefreshing(true);
    try {
      await handlegetFollowUpsApi();
    } finally {
      setIsRefreshing(false);
    }
  };

  const showEmpty = !isLoadingQueue && visible.length === 0;

  return (
    <section className="rounded-lg border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <FilterTabs filter={filter} setFilter={setFilter} counts={counts} />

        <div className="flex items-center gap-2">
          <div className="relative w-60">
            <FiSearch
              size={14}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search email or subject"
              aria-label="Search follow-ups"
              disabled={isLoadingQueue}
              className="pl-8"
            />
          </div>
          <Button
            icon={FiRefreshCw}
            loading={isRefreshing}
            disabled={isLoadingQueue}
            onClick={handleRefresh}
          >
            {isRefreshing ? "Refreshing" : "Refresh"}
          </Button>
        </div>
      </div>

      {isLoadingQueue &&
        Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

      {showEmpty && search && (
        <EmptyState
          icon={FiSearch}
          title="No matches"
          description={`Nothing in this view matches "${search}".`}
          action={<Button onClick={() => setSearch("")}>Clear search</Button>}
        />
      )}

      {showEmpty && !search && (
        <EmptyState
          icon={FiCheck}
          title="Nothing to chase"
          description="No follow-ups in this view right now."
        />
      )}

      {!isLoadingQueue && visible.length > 0 && (
        <div className={isRefreshing ? "pointer-events-none opacity-50" : ""}>
          {visible.map((row, i) => (
            <FollowUpRow
              key={row.followUpId || row.id || i}
              row={row}
              openCompose={openCompose}
              handlegetFollowUpsApi={handlegetFollowUpsApi}
            />
          ))}
        </div>
      )}

      {viewMail && (
        <EmailDetailModal
          viewMail={viewMail}
          setViewMail={(val) => {
            setViewMail(val);
            if (!val) setForceCompose(false);
          }}
          forceCompose={forceCompose}
          onFollowupSent={handlegetFollowUpsApi}
        />
      )}
    </section>
  );
};

export default FollowUpQueue;
