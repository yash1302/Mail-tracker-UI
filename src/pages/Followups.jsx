import { useCallback, useContext, useEffect, useState } from "react";
import FollowUpQueueCard from "../components/followups/FollowUpQueueCard.jsx";
import FollowUpQueue from "../components/followups/FollowUpQueue.jsx";
import { userContext } from "../context/userContext.js";
import { getFollowUpsApi } from "../utils/api.utils.js";
import { useDemoFollowups } from "../hooks/useDemoFollowups.js";

const FOLLOWUP_THRESHOLD_DAYS = 7;

const Followups = () => {
  const [queue, setQueue] = useState([]);
  const [isLoadingQueue, setIsLoadingQueue] = useState(false);
  const { accounts, demoMode } = useContext(userContext);
  const demoFollowups = useDemoFollowups();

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
        setQueue(demoFollowups);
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
  }, [accounts, demoMode, demoFollowups]);

  useEffect(() => {
    if (demoMode) {
      setQueue(demoFollowups);
      setIsLoadingQueue(false);
      return;
    }
    if (accounts.length > 0) {
      handlegetFollowUpsApi();
    }
  }, [accounts, demoMode, demoFollowups, handlegetFollowUpsApi]);

  return (
    <div className="flex flex-col gap-6">
      <FollowUpQueueCard
        counts={counts}
        FOLLOWUP_THRESHOLD_DAYS={FOLLOWUP_THRESHOLD_DAYS}
      />

      <FollowUpQueue
        queue={queue}
        counts={counts}
        handlegetFollowUpsApi={handlegetFollowUpsApi}
        isLoadingQueue={isLoadingQueue}
      />
    </div>
  );
};

export default Followups;
