import { useState } from "react";
import { FiClock, FiRefreshCw, FiX } from "react-icons/fi";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import isEmail from "validator/lib/isEmail";
import { toast } from "react-toastify";
import Modal from "../../common/Modal.jsx";
import AttachmentZone from "../../drafts/AttachmentZone.jsx";
import { updateScheduledEmailApi } from "../../../utils/api.utils.js";
import {
  parseEmailList,
  toLocalInputValue,
  toScheduleISO,
  userTimezone,
  validateScheduleTime,
} from "../../../utils/scheduleUtils.js";

const labelClass =
  "text-[10.5px] font-bold text-slate-400 uppercase tracking-[0.05em] block mb-[7px]";
const inputClass =
  "w-full border border-slate-200 rounded-[9px] px-[12px] py-[9px] text-[13px] text-slate-700 outline-none focus:border-indigo-500 disabled:opacity-50 disabled:bg-slate-50";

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
          "w-full px-[12px] py-[9px] text-[13px] min-h-[120px] outline-none",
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
      toast.error(typeof err === "string" ? err : "Failed to update email");
    } finally {
      setSaving(false);
    }
  };

  const close = () => !saving && onClose();

  return (
    <Modal onClose={close} width="580px">
      <div className="flex items-center justify-between px-[22px] py-[18px] border-b border-slate-100">
        <h2 className="text-[15px] font-bold text-slate-900">
          Edit Scheduled Email
        </h2>
        <button
          onClick={close}
          disabled={saving}
          aria-label="Close"
          className="p-[4px] rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer disabled:opacity-50"
        >
          <FiX size={16} />
        </button>
      </div>

      <fieldset
        disabled={saving}
        className="px-[22px] py-[20px] flex flex-col gap-[14px] max-h-[65vh] overflow-y-auto"
      >
        <div>
          <label className={labelClass}>
            <FiClock size={10} className="inline mr-[4px]" />
            Send at ({userTimezone()})
          </label>
          <input
            type="datetime-local"
            value={scheduleAt}
            min={toLocalInputValue(new Date())}
            onChange={(e) => setScheduleAt(e.target.value)}
            className={inputClass}
          />
        </div>

        {[
          ["To", to, setTo],
          ["CC", cc, setCc],
          ["BCC", bcc, setBcc],
        ].map(([label, value, setValue]) => (
          <div key={label}>
            <label className={labelClass}>{label}</label>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Comma-separated emails"
              className={inputClass}
            />
          </div>
        ))}

        <div>
          <label className={labelClass}>Subject</label>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Message</label>
          <div className="border border-slate-200 rounded-[9px] overflow-hidden">
            <div className="flex gap-1 p-2 bg-slate-50 border-b border-slate-200">
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleBold().run()}
                className="px-2 py-1 bg-white rounded hover:bg-indigo-50"
              >
                B
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                className="px-2 py-1 bg-white rounded hover:bg-indigo-50"
              >
                I
              </button>
            </div>
            <EditorContent editor={editor} />
          </div>
        </div>

        <div>
          <label className={labelClass}>Attachments</label>
          <AttachmentZone attachments={attachments} onChange={setAttachments} />
        </div>
      </fieldset>

      <div className="flex justify-end gap-[8px] px-[22px] py-[14px] border-t border-slate-100 bg-slate-50">
        <button
          onClick={close}
          disabled={saving}
          className="px-[16px] py-[8px] text-[13px] font-medium border border-slate-200 rounded-[10px] text-slate-600 hover:bg-white cursor-pointer disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-[6px] px-[16px] py-[8px] text-[13px] font-semibold rounded-[10px] bg-indigo-500 text-white hover:bg-indigo-600 cursor-pointer disabled:opacity-60"
        >
          {saving && <FiRefreshCw size={13} className="animate-spin" />}
          Save Changes
        </button>
      </div>
    </Modal>
  );
};

export default EditScheduledEmailModal;
