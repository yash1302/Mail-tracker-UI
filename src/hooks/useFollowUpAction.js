import { useContext, useState } from "react";
import { toast } from "react-toastify";
import { markFollowUpRepliedApi, updateFollowUpStatusApi } from "../utils/api.utils.js";
import { userContext } from "../context/userContext.js";

const TOASTS = {
  snooze: "Stopped following up.",
  complete: "Marked as complete.",
  resume: "Follow-up resumed.",
  replied: "Marked as replied.",
};

// They replied / Stop / Mark complete / Resume for one follow-up row. Shared by
// the desktop FollowUpRow and the phone row, so both call the backend the same way.
export const useFollowUpAction = (row, handlegetFollowUpsApi) => {
  const [loadingAction, setLoadingAction] = useState(null);
  const { demoMode } = useContext(userContext);

  const handleAction = async (action) => {
    if (demoMode) {
      toast.info(`Demo mode — this action is simulated.`);
      return;
    }
    const followUpId = row.followUpId || row.id;
    if (!followUpId) {
      toast.error("Follow-up ID missing.");
      return;
    }

    setLoadingAction(action);
    try {
      if (action === "replied") await markFollowUpRepliedApi(followUpId);
      else await updateFollowUpStatusApi(followUpId, action);

      await handlegetFollowUpsApi();
      toast.success(TOASTS[action]);
    } catch (error) {
      console.error(error);
      toast.error(
        action === "replied"
          ? "Failed to mark as replied. Please try again."
          : "That didn't go through. Please try again.",
      );
    } finally {
      setLoadingAction(null);
    }
  };

  return { loadingAction, isActing: loadingAction !== null, handleAction };
};
