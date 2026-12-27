import { useContext, useState } from "react";
import { toast } from "react-toastify";
import {
  markFollowUpRepliedApi,
  stopAutoFollowUpApi,
  updateFollowUpStatusApi,
} from "../utils/api.utils.js";
import { userContext } from "../context/userContext.js";

const ACTIONS = {
  pause: [(id) => updateFollowUpStatusApi(id, "snooze"), "Automatic follow-ups paused."],
  resume: [(id) => updateFollowUpStatusApi(id, "resume"), "On again. The next one goes out in a day at the earliest."],
  stop: [stopAutoFollowUpApi, "Automatic follow-ups stopped."],
  replied: [markFollowUpRepliedApi, "Marked as replied. No more follow-ups will go out."],
};

// Pause / Resume / Stop / They replied for one automatic series. Shared by the
// Automatic list and the card in the email popup.
const useAutoFollowUpAction = (followUpId, onChanged) => {
  const [acting, setActing] = useState(null);
  const { demoMode } = useContext(userContext);

  const run = async (action) => {
    if (demoMode) {
      toast.info("Demo mode — automatic follow-ups can't be changed.");
      return;
    }
    const [call, done] = ACTIONS[action];
    setActing(action);
    try {
      await call(followUpId);
      toast.success(done);
      await onChanged?.(action);
    } catch (error) {
      console.error(error);
      toast.error(
        typeof error === "string" ? error : error?.message || "That didn't go through. Please try again.",
      );
    } finally {
      setActing(null);
    }
  };

  return { acting, run };
};

export default useAutoFollowUpAction;
