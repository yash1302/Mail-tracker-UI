import { useContext, useState } from "react";
import { FiSearch, FiCheck, FiRefreshCw } from "react-icons/fi";
import { toast } from "react-toastify";
import FilterTabs from "./FilterTabs.jsx";
import FollowUpRow from "./FollowUpRow.jsx";
import FollowUpPhoneRow, { FollowUpPhoneSkeletonRow } from "./FollowUpPhoneRow.jsx";
import { userContext } from "../../context/userContext.js";
import AutoFollowUpModal from "../autofollowups/AutoFollowUpModal.jsx";
import EmailDetailModal from "../modals/EmailDetailModal.jsx";
import Button from "../common/Button.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import PullToRefresh from "../common/PullToRefresh.jsx";
import ShowMore, { PAGE_SIZE } from "../common/ShowMore.jsx";
import { Input } from "../common/Field.jsx";
import { formatCount, recipientLabel } from "../../utils/recipient.js";

const PHONE = "(max-width: 767.98px)";

// Phones keep the chosen segment while the user visits other tabs, as a native
// tab bar keeps each section's state (useTabScroll keeps the scroll). Resets on reload.
let phoneFilter = "Pending";

// Phone filter: a segmented control with the counts inside replaces the stats
// card. Keys are FilterTabs' keys; phones also get Completed.
const SEGMENTS = [
  ["Pending", "Pending"],
  ["Snoozed", "Stopped"],
  ["Completed", "Done"],
  ["All", "All"],
];

// Rows are rendered a page at a time (ShowMore): a queue is worked oldest-first,
// so nobody needs row 900 on screen, and 1,000 rows made every search
// keystroke take ~700ms.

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
  onAutomated,
  isLoadingQueue = false,
}) => {
  // Phones open on what needs doing; desktop keeps All.
  const [filter, setFilter] = useState(() => (window.matchMedia(PHONE).matches ? phoneFilter : "All"));
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { demoMode } = useContext(userContext);
  const [viewMail, setViewMail] = useState(null);
  const [forceCompose, setForceCompose] = useState(false);
  const [automating, setAutomating] = useState(null);

  const toViewMail = (row) => ({
    threadId: row.threadId,
    followUpId: row.followUpId || row.id,
    autoFollowUp: row.auto,
    gmailUrl: row.gmailUrl,
    isReplied: row.isReplied,
    subject: row.subject,
    email: row.to?.[0] || row.email,
    name: recipientLabel(row),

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

  const openCompose = (row) => {
    setViewMail(toViewMail(row));
    setForceCompose(true);
  };

  // Phone rows: a pending lead opens the follow-up form, others the thread.
  const openPhoneRow = (row) => {
    if (row.status === "Pending") openCompose(row);
    else setViewMail(toViewMail(row));
  };

  const changeFilter = (value) => {
    if (window.matchMedia(PHONE).matches) phoneFilter = value;
    setFilter(value);
    setLimit(PAGE_SIZE);
  };

  const changeSearch = (value) => {
    setSearch(value);
    setLimit(PAGE_SIZE);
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

  const emptyState = search ? (
    <EmptyState
      icon={FiSearch}
      title="No matches"
      description={`Nothing in this view matches "${search}".`}
      action={<Button onClick={() => setSearch("")}>Clear search</Button>}
    />
  ) : (
    <EmptyState icon={FiCheck} title="Nothing to chase" description="No follow-ups in this view right now." />
  );

  return (
    <>
      {/* Phone (below md): segmented filter + search stick under the Navbar, the
          list is one inset card of one-tap rows. Desktop is the section below. */}
      <div className="flex flex-col md:hidden">
        {/* -top-5 cancels <main>'s py-5, which sticky counts from. */}
        <div className="sticky -top-5 z-10 -mx-4 flex flex-col gap-2.5 border-b border-line bg-paper px-4 pb-3 pt-2">
          <div role="tablist" aria-label="Filter follow-ups" className="grid grid-cols-4 gap-0.5 rounded-lg bg-paper-2 p-0.5">
            {SEGMENTS.map(([key, label]) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => changeFilter(key)}
                  className={`flex h-11 flex-col items-center justify-center rounded-md text-[12px] leading-tight transition-colors duration-100 ${
                    active ? "bg-surface font-medium text-ink shadow-[0_0_0_1px_var(--color-line)]" : "text-ink-3 active:bg-paper"
                  }`}
                >
                  {label}
                  <span className="font-mono text-[11px] tabular-nums text-ink-3">{formatCount(counts?.[key] ?? 0)}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1">
            <div className="relative min-w-0 flex-1">
              <FiSearch size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3" />
              <Input
                value={search}
                onChange={(e) => changeSearch(e.target.value)}
                placeholder="Search"
                aria-label="Search follow-ups"
                enterKeyHint="search"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                // Results filter as you type, so Search only closes the keyboard.
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                disabled={isLoadingQueue}
                className="h-11! pl-8"
              />
            </div>
            <button
              type="button"
              aria-label={isRefreshing ? "Refreshing" : "Refresh"}
              disabled={isLoadingQueue || isRefreshing}
              onClick={handleRefresh}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-2 active:bg-paper-2 disabled:opacity-50"
            >
              <FiRefreshCw size={16} className={isRefreshing ? "animate-spin motion-reduce:animate-none" : ""} />
            </button>
          </div>
        </div>

        <div className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">
          {isLoadingQueue && (
            <ul>
              {Array.from({ length: 5 }).map((_, i) => <FollowUpPhoneSkeletonRow key={i} />)}
            </ul>
          )}
          {showEmpty && emptyState}
          {!isLoadingQueue && visible.length > 0 && (
            <div className={isRefreshing ? "pointer-events-none opacity-50" : ""}>
              <ul>
                {visible.slice(0, limit).map((row, i) => (
                  <FollowUpPhoneRow
                    key={row.followUpId || row.id || i}
                    row={row}
                    onOpen={openPhoneRow}
                    onAutomate={setAutomating}
                    handlegetFollowUpsApi={handlegetFollowUpsApi}
                  />
                ))}
              </ul>
              <ShowMore shown={limit} total={visible.length} onMore={() => setLimit((n) => n + PAGE_SIZE)} />
            </div>
          )}
        </div>
      </div>

      <section className="rounded-lg border border-line bg-surface max-md:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
          <FilterTabs
            filter={filter}
            setFilter={changeFilter}
            counts={counts}
          />

          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-60 sm:flex-none">
              <FiSearch
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3"
              />
              <Input
                value={search}
                onChange={(e) => changeSearch(e.target.value)}
                placeholder="Search email or subject"
                aria-label="Search follow-ups"
                enterKeyHint="search"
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

        {showEmpty && emptyState}

        {!isLoadingQueue && visible.length > 0 && (
          <div className={`@container ${isRefreshing ? "pointer-events-none opacity-50" : ""}`}>
            {visible.slice(0, limit).map((row, i) => (
              <FollowUpRow
                key={row.followUpId || row.id || i}
                row={row}
                openCompose={openCompose}
                onAutomate={setAutomating}
                handlegetFollowUpsApi={handlegetFollowUpsApi}
              />
            ))}
            <ShowMore
              shown={limit}
              total={visible.length}
              onMore={() => setLimit((n) => n + PAGE_SIZE)}
            />
          </div>
        )}
      </section>

      <PullToRefresh
        onRefresh={handleRefresh}
        disabled={isLoadingQueue || isRefreshing || !!viewMail || !!automating}
      />

      {automating && (
        <AutoFollowUpModal
          item={{ ...automating, followUpId: automating.followUpId || automating.id, auto: automating.auto ?? null }}
          onClose={() => setAutomating(null)}
          onSaved={() => {
            setAutomating(null);
            onAutomated?.();
          }}
        />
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
    </>
  );
};

export default FollowUpQueue;
