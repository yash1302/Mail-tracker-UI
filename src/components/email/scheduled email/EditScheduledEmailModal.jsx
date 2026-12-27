import { useState } from "react";
import { FiBold, FiClock, FiItalic, FiX } from "react-icons/fi";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import isEmail from "validator/lib/isEmail";
import { toast } from "react-toastify";
import Modal, { ModalFooter, ModalHeader } from "../../common/Modal.jsx";
import Button from "../../common/Button.jsx";
import ConfirmDialog from "../../common/ConfirmDialog.jsx";
import ComposeFollowUps from "../../autofollowups/ComposeFollowUps.jsx";
import useFollowUpSteps from "../../../hooks/useFollowUpSteps.js";
import { toFollowUps } from "../../../utils/autoFollowUps.js";
import useBackClose from "../../../hooks/useBackClose.js";
import { Input, Label } from "../../common/Field.jsx";
import AttachmentZone from "../../drafts/AttachmentZone.jsx";
import { updateScheduledEmailApi } from "../../../utils/api.utils.js";
import {
  parseEmailList,
  toLocalInputValue,
  toScheduleISO,
  userTimezone,
  validateScheduleTime,
} from "../../../utils/scheduleUtils.js";
import { LIMITS } from "../../../utils/limits.js";
import { formatCount } from "../../../utils/recipient.js";

const PHONE = "(max-width: 767.98px)";

// "1,284 recipients" for a field with more than one address, else nothing.
const countHint = (value) => {
  const n = parseEmailList(value).length;
  return n > 1 ? `${formatCount(n)} recipients` : null;
};

// What the follow-ups field would send, to tell whether it was changed.
const followUpsKey = (steps = [], remindBefore = true) =>
  steps.length
    ? JSON.stringify([steps.map((s) => [Number(s.waitDays), s.body]), remindBefore])
    : "";

const EditScheduledEmailModal = ({ email, onClose, onSaved, demoMode = false }) => {
  const initialTime = toLocalInputValue(email.scheduledAt);
  const [to, setTo] = useState((email.to || []).join(", "));
  const [cc, setCc] = useState((email.cc || []).join(", "));
  const [bcc, setBcc] = useState((email.bcc || []).join(", "));
  const [subject, setSubject] = useState(email.subject || "");
  const [body, setBody] = useState(email.htmlBody || "");
  const [scheduleAt, setScheduleAt] = useState(initialTime);
  const [attachments, setAttachments] = useState(email.attachments || []);
  const [saving, setSaving] = useState(false);
  const followUps = useFollowUpSteps(email.followUps || undefined);
  const followUpsChanged =
    followUpsKey(followUps.enabled ? followUps.steps : [], followUps.remindBefore) !==
    followUpsKey(email.followUps?.steps, email.followUps?.remindBefore);
  const [isPhone] = useState(() => window.matchMedia(PHONE).matches);
  // Phones ask before throwing away changes (×, or the phone's Back), as the
  // draft dialog does. Desktop keeps its one-click Cancel.
  const [askLeave, setAskLeave] = useState(false);

  const editor = useEditor({
    extensions: [StarterKit],
    content: email.htmlBody || "",
    onUpdate: ({ editor }) => setBody(editor.getHTML()),
    editorProps: {
      attributes: {
        class:
          "w-full px-3 py-2 text-[13px] leading-relaxed text-ink min-h-32 outline-none",
      },
    },
  });

  const validate = (toList, ccList, bccList) => {
    if (!toList.length) return "Add at least one recipient";
    const all = [...toList, ...ccList, ...bccList];
    const invalid = all.find((e) => !isEmail(e));
    if (invalid) return `${invalid} is not a valid email`;
    if (new Set(all).size !== all.length)
      return "An email appears more than once in To/CC/BCC";
    if (!body.replace(/<[^>]*>/g, "").trim()) return "Message can't be empty";
    if (scheduleAt !== initialTime) return validateScheduleTime(scheduleAt);
    return null;
  };

  const handleSave = async () => {
    const toList = parseEmailList(to);
    const ccList = parseEmailList(cc);
    const bccList = parseEmailList(bcc);

    const error = validate(toList, ccList, bccList);
    if (error) {
      toast.warning(error);
      return;
    }
    if (followUps.enabled && !followUps.check()) return;

    if (demoMode) {
      toast.info("Demo mode — scheduled emails can't be changed.");
      onClose();
      return;
    }

    const formData = new FormData();
    formData.append("to", JSON.stringify(toList));
    formData.append("cc", JSON.stringify(ccList));
    formData.append("bcc", JSON.stringify(bccList));
    formData.append("subject", subject);
    formData.append("body", body);
    formData.append(
      "existingAttachments",
      JSON.stringify(attachments.filter((a) => a._id).map((a) => a._id)),
    );
    attachments
      .filter((a) => a instanceof File)
      .forEach((file) => formData.append("files", file));
    if (scheduleAt !== initialTime) {
      formData.append("scheduledAt", toScheduleISO(scheduleAt));
      formData.append("timezone", userTimezone());
    }

    // Left out, the server keeps them; empty turns them off.
    if (followUpsChanged) {
      formData.append(
        "followUps",
        followUps.enabled
          ? JSON.stringify(toFollowUps(followUps.steps, followUps.remindBefore))
          : "",
      );
    }

    setSaving(true);
    try {
      const result = await updateScheduledEmailApi(email.id, formData);
      toast.success("Scheduled email updated");
      onSaved(result.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const close = () => !saving && onClose();

  const hasChanges = () =>
    to !== (email.to || []).join(", ") ||
    cc !== (email.cc || []).join(", ") ||
    bcc !== (email.bcc || []).join(", ") ||
    subject !== (email.subject || "") ||
    body !== (email.htmlBody || "") ||
    scheduleAt !== initialTime ||
    attachments !== (email.attachments || []) ||
    followUpsChanged;
  const leave = () => {
    if (saving) return;
    if (isPhone && hasChanges()) setAskLeave(true);
    else onClose();
  };

  // Phone Back closes the discard question, then the dialog.
  useBackClose(1 + (askLeave ? 1 : 0), () => {
    if (askLeave) setAskLeave(false);
    else leave();
  });

  const toolButton =
    "flex h-9 w-9 md:h-7 md:w-7 items-center justify-center rounded text-ink-2 hover:bg-paper-2 hover:text-ink";

  return (
    <>
      <Modal onClose={close} width="580px" fullScreen>
        {/* Phones: a native full-screen bar, × on the left, Save on the right; the
            desktop header and footer below are unchanged from md up. */}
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
            Edit scheduled email
          </h3>
          <Button variant="primary" onClick={handleSave} loading={saving}>
            Save
          </Button>
        </header>

        <div className="hidden md:contents">
          <ModalHeader title="Edit scheduled email" onClose={close} />
        </div>

        <fieldset
          disabled={saving}
          className="flex flex-col gap-4 overflow-y-auto overscroll-contain px-5 py-5 max-md:flex-1"
        >
          <div>
            <Label htmlFor="schedule-at" hint={userTimezone()}>
              <span className="inline-flex items-center gap-1.5">
                <FiClock size={12} /> Send at
              </span>
            </Label>
            <Input
              id="schedule-at"
              type="datetime-local"
              value={scheduleAt}
              min={toLocalInputValue(new Date())}
              onChange={(e) => setScheduleAt(e.target.value)}
            />
          </div>

          {[
            ["To", to, setTo],
            ["CC", cc, setCc],
            ["BCC", bcc, setBcc],
          ].map(([label, value, setValue]) => (
            <div key={label}>
              {/* Phones: a one-line field hides how many addresses it holds. */}
              <Label htmlFor={`schedule-${label}`} hint={isPhone && countHint(value)}>
                {label}
              </Label>
              <Input
                id={`schedule-${label}`}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Comma-separated emails"
                className="font-mono text-[12.5px]"
              />
            </div>
          ))}

          <div>
            <Label htmlFor="schedule-subject">Subject</Label>
            <Input id="schedule-subject" value={subject} maxLength={LIMITS.subject} onChange={(e) => setSubject(e.target.value)} />
          </div>

          <div>
            <Label>Message</Label>
            <div className="overflow-hidden rounded-md border border-line focus-within:border-ink">
              <div className="flex gap-0.5 border-b border-line bg-paper p-1">
                <button
                  type="button"
                  aria-label="Bold"
                  onClick={() => editor?.chain().focus().toggleBold().run()}
                  className={toolButton}
                >
                  <FiBold size={13} />
                </button>
                <button
                  type="button"
                  aria-label="Italic"
                  onClick={() => editor?.chain().focus().toggleItalic().run()}
                  className={toolButton}
                >
                  <FiItalic size={13} />
                </button>
              </div>
              <EditorContent editor={editor} />
            </div>
          </div>

          <div>
            <Label>Attachments</Label>
            <AttachmentZone attachments={attachments} onChange={setAttachments} />
          </div>

          <ComposeFollowUps
            series={followUps}
            subject={subject}
            body={body}
            from={scheduleAt || null}
            recipientCount={parseEmailList(to).length}
            disabled={saving}
          />
        </fieldset>

        <ModalFooter className="max-md:hidden">
          <Button onClick={close} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} loading={saving}>
            Save changes
          </Button>
        </ModalFooter>
      </Modal>

      {askLeave && (
        <ConfirmDialog
          title="Discard changes?"
          message="Your changes to this scheduled email will be lost."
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

export default EditScheduledEmailModal;
