import { useState } from "react";
import { FiBold, FiClock, FiItalic } from "react-icons/fi";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import isEmail from "validator/lib/isEmail";
import { toast } from "react-toastify";
import Modal, { ModalFooter, ModalHeader } from "../../common/Modal.jsx";
import Button from "../../common/Button.jsx";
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

const EditScheduledEmailModal = ({ email, onClose, onSaved }) => {
  const initialTime = toLocalInputValue(email.scheduledAt);
  const [to, setTo] = useState(email.to.join(", "));
  const [cc, setCc] = useState((email.cc || []).join(", "));
  const [bcc, setBcc] = useState((email.bcc || []).join(", "));
  const [subject, setSubject] = useState(email.subject || "");
  const [body, setBody] = useState(email.htmlBody || "");
  const [scheduleAt, setScheduleAt] = useState(initialTime);
  const [attachments, setAttachments] = useState(email.attachments || []);
  const [saving, setSaving] = useState(false);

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

  const toolButton =
    "flex h-7 w-7 items-center justify-center rounded text-ink-2 hover:bg-paper-2 hover:text-ink";

  return (
    <Modal onClose={close} width="580px">
      <ModalHeader title="Edit scheduled email" onClose={close} />

      <fieldset disabled={saving} className="flex flex-col gap-4 overflow-y-auto px-5 py-5">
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
            <Label htmlFor={`schedule-${label}`}>{label}</Label>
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
      </fieldset>

      <ModalFooter>
        <Button onClick={close} disabled={saving}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSave} loading={saving}>
          Save changes
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default EditScheduledEmailModal;
