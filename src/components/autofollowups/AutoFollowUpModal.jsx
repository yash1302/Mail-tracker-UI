import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiCheck, FiChevronDown, FiChevronUp, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import Modal, { ModalFooter, ModalHeader } from "../common/Modal.jsx";
import Button from "../common/Button.jsx";
import ConfirmDialog from "../common/ConfirmDialog.jsx";
import StepsEditor from "./StepsEditor.jsx";
import useBackClose from "../../hooks/useBackClose.js";
import useFollowUpSteps from "../../hooks/useFollowUpSteps.js";
import { userContext } from "../../context/userContext.js";
import { saveAutoFollowUpApi } from "../../utils/api.utils.js";
import { dayLabel, isUpcoming, lastSentStep, stepsLeft, toFollowUps } from "../../utils/autoFollowUps.js";
import { sanitizeHtml } from "../../utils/sanitizeHtml.js";

const SentStep = ({ step, number }) => {
  const [open, setOpen] = useState(false);
  return (
    <li className="rounded-md border border-line bg-paper">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-9 w-full items-center gap-2 px-3 py-1.5 text-left text-[12.5px] text-ink-2 max-md:min-h-11"
      >
        <FiCheck size={13} className="shrink-0 text-ok" />
        Follow-up {number} sent {dayLabel(step.sentAt)}
        {open ? <FiChevronUp size={13} className="ml-auto" /> : <FiChevronDown size={13} className="ml-auto" />}
      </button>
      {open && (
        <div
          dir="auto"
          className="border-t border-line px-3 py-2.5 text-[13px] leading-relaxed text-ink-2 [overflow-wrap:anywhere] [&_p]:mb-2"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(step.body) }}
        />
      )}
    </li>
  );
};

// Set up or edit the automatic follow-ups of an email that was already sent.
// `item` is { followUpId, threadId, to, subject, auto, sentAt }. `nestedBack` is
// given by a dialog this opens from: that dialog owns the phone's Back, and gets
// told how many levels are open here and what Back should do.
const AutoFollowUpModal = ({ item, onClose, onSaved, nestedBack }) => {
  const { demoMode } = useContext(userContext);
  const { auto } = item;
  // A finished series starts over with new text; one the user stopped keeps its text.
  const editing = isUpcoming(auto);
  const left = stepsLeft(auto);
  const sent = (auto?.steps || []).filter((s) => s.sentAt);
  // A new series after a finished one counts from 1 again.
  const sentCount = editing ? sent.length : 0;
  const series = useFollowUpSteps({ steps: left, remindBefore: auto?.remindBefore ?? true });
  const [initialSteps] = useState(series.steps);
  const [saving, setSaving] = useState(false);
  const [askLeave, setAskLeave] = useState(false);

  const changed =
    series.steps !== initialSteps || series.remindBefore !== (auto?.remindBefore ?? true);

  const leave = useCallback(() => {
    if (saving) return;
    if (changed) setAskLeave(true);
    else onClose();
  }, [changed, saving, onClose]);

  const onBack = () => {
    if (askLeave) setAskLeave(false);
    else leave();
  };
  const levels = 1 + (askLeave ? 1 : 0);
  useBackClose(nestedBack ? 0 : levels, onBack);

  const backRef = useRef(onBack);
  useLayoutEffect(() => {
    backRef.current = onBack;
  });
  useEffect(() => {
    nestedBack?.(levels, () => backRef.current());
  }, [nestedBack, levels]);
  useEffect(() => () => nestedBack?.(0, null), [nestedBack]);

  const save = async () => {
    if (!series.check()) return;
    if (demoMode) {
      toast.info("Demo mode — automatic follow-ups aren't sent.");
      onClose();
      return;
    }
    setSaving(true);
    try {
      const result = await saveAutoFollowUpApi(
        item.followUpId,
        toFollowUps(series.steps, series.remindBefore),
      );
      toast.success(editing ? "Automatic follow-ups saved." : "Automatic follow-ups are on.");
      onSaved(result?.data);
    } catch (error) {
      console.error(error);
      const missing = error.details?.missingVariables
        ?.flatMap((m) => m.missing)
        .filter((key, i, all) => all.indexOf(key) === i);
      toast.error(missing?.length ? `No value for ${missing.join(", ")}. Write it out instead.` : error.message);
    } finally {
      setSaving(false);
    }
  };

  const to = item.to?.[0] || "";
  const saveLabel = editing ? "Save" : "Turn on";
  const canSave = series.steps.length > 0 && !series.generating && (!editing || changed);
  // The wait counts from the last email that went out in the thread.
  const from = lastSentStep(auto)?.sentAt || item.sentAt;

  return (
    <>
      <Modal onClose={leave} width="620px" fullScreen>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-5 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            icon={FiX}
            onClick={leave}
            disabled={saving}
            aria-label="Cancel"
            className="-my-1.5 -ml-2 h-11 w-11"
          />
          <h3 className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">
            Automatic follow-ups
          </h3>
          <Button variant="primary" onClick={save} loading={saving} disabled={!canSave}>
            {saveLabel}
          </Button>
        </header>
        <div className="hidden md:contents">
          <ModalHeader title="Automatic follow-ups" onClose={leave} />
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-5 py-4">
          <div className="rounded-md border border-line bg-paper px-3 py-2">
            <p className="label-caps">Following up on</p>
            <p dir="auto" className="mt-0.5 text-[13px] text-ink-2 [overflow-wrap:anywhere]">
              {item.subject?.trim() || "(no subject)"}
            </p>
            {to && (
              <p dir="ltr" className="mt-0.5 font-mono text-[11.5px] text-ink-3 [overflow-wrap:anywhere]">
                {to}
              </p>
            )}
          </div>

          {auto?.status === "Failed" && auto.lastError && (
            <p className="rounded-md border border-bad/20 bg-bad-tint px-3 py-2 text-[12.5px] leading-relaxed text-bad [overflow-wrap:anywhere]">
              The last one wasn&apos;t sent: {auto.lastError}
            </p>
          )}

          {sent.length > 0 && (
            <ul className="flex flex-col gap-2">
              {sent.map((step, i) => (
                <SentStep key={step.sentAt + i} step={step} number={i + 1} />
              ))}
            </ul>
          )}

          <StepsEditor
            series={series}
            from={from}
            turnOn
            sentCount={sentCount}
            aiSource={item.threadId ? { threadId: item.threadId } : null}
            aiHint="AI can't draft for this email because its thread is missing."
            disabled={saving}
          />
        </div>

        <ModalFooter className="max-md:hidden">
          <Button onClick={leave} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save} loading={saving} disabled={!canSave}>
            {saveLabel}
          </Button>
        </ModalFooter>
      </Modal>

      {askLeave && (
        <ConfirmDialog
          title="Discard changes?"
          message="What you wrote for these follow-ups will be lost."
          confirmLabel="Discard"
          cancelLabel="Keep editing"
          danger
          onConfirm={() => {
            setAskLeave(false);
            onClose();
          }}
          onClose={() => setAskLeave(false)}
        />
      )}
    </>
  );
};

export default AutoFollowUpModal;
