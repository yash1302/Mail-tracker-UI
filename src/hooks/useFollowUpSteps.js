import { useContext, useState } from "react";
import { toast } from "react-toastify";
import { generateAIFollowUpsApi } from "../utils/api.utils.js";
import { AI_STEP_COUNT, MAX_STEPS, findStepError, hasText, newStep } from "../utils/autoFollowUps.js";
import { userContext } from "../context/userContext.js";
import { DEMO_AI_FOLLOWUPS } from "../data/demoData.js";

// The follow-ups being written in the compose form, the scheduled email dialog or
// the automatic follow-ups dialog. Removing one, or letting AI replace them, keeps
// the old steps in `undo` until the next edit.
const useFollowUpSteps = ({ steps: initialSteps = [], remindBefore: initialRemind = true } = {}) => {
  // The checkbox of the compose form and the scheduled email dialog. Turning it off
  // keeps what was written, in case it was a stray click.
  const [enabled, setEnabled] = useState(initialSteps.length > 0);
  const [steps, setSteps] = useState(() => initialSteps.map(newStep));
  const [remindBefore, setRemindBefore] = useState(initialRemind);
  const [undo, setUndo] = useState(null);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);
  const { demoMode } = useContext(userContext);

  const update = (id, patch) => {
    setSteps((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    setError((e) => (e?.id === id ? null : e));
    setUndo(null);
  };

  const add = () => {
    setSteps((list) => (list.length < MAX_STEPS ? [...list, newStep({ waitDays: list.length ? 5 : 3 })] : list));
    setUndo(null);
  };

  const remove = (id) => {
    const index = steps.findIndex((s) => s.id === id);
    setUndo(hasText(steps[index]?.body) ? { steps, text: "Follow-up removed." } : null);
    setSteps(steps.filter((s) => s.id !== id));
    setError(null);
  };

  const restore = () => {
    if (!undo) return;
    setSteps(undo.steps);
    setUndo(null);
    setError(null);
  };

  const clear = () => {
    setEnabled(false);
    setSteps([]);
    setRemindBefore(true);
    setUndo(null);
    setError(null);
  };

  // `source` is what the AI writes from: { subject, body } or { threadId }.
  const generate = async (source, max = MAX_STEPS) => {
    const count = Math.min(AI_STEP_COUNT, max);
    const replace = (drafts) => {
      setUndo(steps.some((s) => hasText(s.body)) ? { steps, text: "AI replaced what you wrote." } : null);
      setSteps(drafts.slice(0, max).map(newStep));
      setError(null);
    };
    if (demoMode) {
      replace(DEMO_AI_FOLLOWUPS.slice(0, count));
      toast.info("Demo mode — these are sample follow-ups.");
      return;
    }
    setGenerating(true);
    try {
      const result = await generateAIFollowUpsApi({ ...source, count, tone: "professional" });
      const drafts = result?.data?.steps;
      if (!drafts?.length) throw new Error("AI didn't return any follow-ups. Please try again.");
      replace(drafts);
      toast.success("Follow-ups written. Read them before you turn them on.");
    } catch (err) {
      console.error(err);
      toast.error(err?.message || "Failed to write the follow-ups");
    } finally {
      setGenerating(false);
    }
  };

  // False when a step can't be sent: marks it and brings its field into view.
  const check = () => {
    if (!steps.length) {
      toast.warning("Write at least one automatic follow-up, or turn them off.");
      return false;
    }
    const problem = findStepError(steps);
    setError(problem);
    if (!problem) return true;
    requestAnimationFrame(() => {
      const field = document.getElementById(`${problem.id}-${problem.field}`);
      field?.scrollIntoView({ block: "center" });
      field?.focus({ preventScroll: true });
    });
    return false;
  };

  return {
    enabled,
    setEnabled,
    steps,
    remindBefore,
    setRemindBefore,
    undo,
    error,
    generating,
    update,
    add,
    remove,
    restore,
    clear,
    generate,
    check,
  };
};

export default useFollowUpSteps;
