import { useCallback, useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FollowUpQueueCard from "../components/followups/FollowUpQueueCard.jsx";
import FollowUpQueue from "../components/followups/FollowUpQueue.jsx";
import AutoFollowUpList from "../components/autofollowups/AutoFollowUpList.jsx";
import { userContext } from "../context/userContext.js";
import { getAutoFollowUpsApi, getFollowUpsApi } from "../utils/api.utils.js";
import { isUpcoming } from "../utils/autoFollowUps.js";
import { formatCount } from "../utils/recipient.js";
import { DEMO_AUTO_FOLLOWUPS, DEMO_FOLLOWUPS } from "../data/demoData.js";
import { useDevFollowups } from "../dev/followupFixtures.js";
import { FollowupDataToggle } from "../dev/ScheduledDataToggle.jsx";

const FOLLOWUP_THRESHOLD_DAYS = 7;

// "queue" is what the user sends; "automatic" is what Mail Tracker sends. The
// reminder email links to ?tab=automatic.
const TABS = [
  ["queue", "Yours to send"],
  ["automatic", "Automatic"],
];

const Followups = () => {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "automatic" ? "automatic" : "queue";
  const [autoList, setAutoList] = useState({ status: "loading", items: [], error: "" });
  const [fetchedQueue, setQueue] = useState([]);
  const [fetchingQueue, setIsLoadingQueue] = useState(false);
  const { accounts, demoMode } = useContext(userContext);
  // Dev-only ?queue=<state> fixtures replace what the fetch returned.
  const dev = useDevFollowups();
  const queue = dev?.queue ?? (dev?.loading ? [] : fetchedQueue);
  const isLoadingQueue = dev?.loading || fetchingQueue;

  const counts = {
    Pending: queue.filter((x) => x.status === "Pending").length,
    Snoozed: queue.filter((x) => x.status === "Stopped").length,
    Completed: queue.filter((x) => x.status === "Completed").length,
    All: queue.length,
  };

  const handlegetFollowUpsApi = useCallback(async () => {
    setIsLoadingQueue(true);

    try {
      if (demoMode) {
        setQueue(DEMO_FOLLOWUPS);
        return;
      }
      const data = await getFollowUpsApi(
        accounts[0]?.id,
        accounts[0]?.gmailAccountId,
      );
      setQueue(data?.data?.data || []);
    } catch (error) {
      console.error("Error fetching follow-ups:", error);
    } finally {
      setIsLoadingQueue(false);
    }
  }, [accounts, demoMode]);

  const fetchAuto = useCallback(async () => {
    if (demoMode) {
      setAutoList({ status: "ready", items: DEMO_AUTO_FOLLOWUPS(), error: "" });
      return;
    }
    if (!accounts.length) return;
    try {
      const result = await getAutoFollowUpsApi({ gmailAccountId: accounts[0]?.gmailAccountId });
      setAutoList({ status: "ready", items: result?.data || [], error: "" });
    } catch (error) {
      console.error("Error fetching automatic follow-ups:", error);
      // A failed refresh keeps the list that is on screen.
      setAutoList((list) =>
        list.status === "ready" ? list : { status: "error", items: [], error: error.message },
      );
    }
  }, [accounts, demoMode]);

  useEffect(() => {
    const load = async () => {
      await fetchAuto();
    };
    load();
  }, [fetchAuto]);

  // Turning a series on moves the email from one tab to the other.
  const refreshBoth = () => Promise.all([handlegetFollowUpsApi(), fetchAuto()]);

  const selectTab = (key) => {
    const next = new URLSearchParams(params);
    if (key === "automatic") next.set("tab", key);
    else next.delete("tab");
    setParams(next, { replace: true });
  };

  const upcoming = autoList.items.filter((x) => isUpcoming(x.auto)).length;

  useEffect(() => {
    if (demoMode) {
      setQueue(DEMO_FOLLOWUPS);
      setIsLoadingQueue(false);
      return;
    }
    if (accounts.length > 0) {
      handlegetFollowUpsApi();
    }
  }, [accounts, demoMode, handlegetFollowUpsApi]);

  return (
    <div className="flex flex-col gap-6 pb-5 md:pb-0">
      <div role="tablist" aria-label="Follow-ups" className="-mb-1 flex gap-4 border-b border-line sm:gap-6">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => selectTab(key)}
            className={`-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 pb-2.5 text-[13px] font-medium transition-colors max-md:-mt-3.5 max-md:pt-3.5 ${
              tab === key ? "border-ink text-ink" : "border-transparent text-ink-3 hover:text-ink-2"
            }`}
          >
            {label}
            {key === "automatic" && upcoming > 0 && (
              <span className="font-mono text-[11px] font-normal text-ink-3">{formatCount(upcoming)}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "automatic" ? (
        <AutoFollowUpList
          items={autoList.items}
          status={autoList.status}
          error={autoList.error}
          onRefresh={refreshBoth}
        />
      ) : (
        <>
          {/* Phones: the rule as one caption; the counts live in the filter control. */}
          <p className="-mb-3 text-[13px] leading-relaxed text-ink-3 md:hidden">
            Sent {FOLLOWUP_THRESHOLD_DAYS}+ days ago with no reply recorded.
          </p>

          <FollowUpQueueCard
            counts={counts}
            FOLLOWUP_THRESHOLD_DAYS={FOLLOWUP_THRESHOLD_DAYS}
          />

          <FollowUpQueue
            queue={queue}
            counts={counts}
            handlegetFollowUpsApi={handlegetFollowUpsApi}
            onAutomated={refreshBoth}
            isLoadingQueue={isLoadingQueue}
          />
        </>
      )}

      {import.meta.env.DEV && <FollowupDataToggle />}
    </div>
  );
};

export default Followups;
