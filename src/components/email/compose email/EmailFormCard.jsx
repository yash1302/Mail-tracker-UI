import {
  FiEdit3,
  FiChevronUp,
  FiChevronDown,
  FiAlignLeft,
  FiType,
  FiSend,
  FiRefreshCw,
  FiUsers,
  FiCheck,
  FiLink2,
  FiClock,
  FiX,
  FiAlertTriangle,
} from "react-icons/fi";

import DraftPicker from "./DraftPicker.jsx";
import RecipientInput from "./RecipientInput.jsx";
import AttachmentUpload from "./AttachmentUpload.jsx";
import { useContext, useEffect, useRef, useState } from "react";
import { userContext } from "../../../context/userContext.js";
import { scheduleEmailApi, sendEmail } from "../../../utils/api.utils.js";
import {
  formatScheduledAt,
  toLocalInputValue,
  toScheduleISO,
  userTimezone,
  validateScheduleTime,
} from "../../../utils/scheduleUtils.js";
import { toast } from "react-toastify";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import isEmail from "validator/lib/isEmail";
import { useBlocker } from "react-router-dom";
import usePersonalization from "../../../hooks/usePersonalization.js";
import PersonalizationPanel from "../../personalize/PersonalizationPanel.jsx";
import VariablePicker from "../../personalize/VariablePicker.jsx";
import MissingValuesDialog from "../../personalize/MissingValuesDialog.jsx";
import ConfirmDialog from "../../common/ConfirmDialog.jsx";
import {
  LARGE_SEND_THRESHOLD,
  placeholderFor,
  summarizeSendResult,
} from "../../../utils/personalization.js";

const EmailFormCard = ({
  setSubject,
  setBody,
  setAllTo,
  allTo,
  subject,
  body,
}) => {
  const [showCCBcc, setShowCCBcc] = useState(false);
  const [showDraftPicker, setShowDraftPicker] = useState(false);
  const [recipients, setRecipients] = useState([]);
  const [recipientInput, setRecipientInput] = useState("");
  const [ccRecipientInput, setCCRecipientInput] = useState("");
  const [bccRecipientInput, setBCCRecipientInput] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [sending, setSending] = useState(false);
  const [ccRecipients, setCCRecipients] = useState([]);
  const [bccRecipients, setBCCRecipients] = useState([]);
  const fileRef = useRef(null);
  const [canSend, setCanSend] = useState(false);
  const [containsLinks, setContainsLinks] = useState(false);
  const [draftId, setDraftId] = useState(null);
  const [editorContent, setEditorContent] = useState("");
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduleAt, setScheduleAt] = useState("");

  const [missingPrompt, setMissingPrompt] = useState(null);
  const subjectRef = useRef(null);

  const { accounts, demoMode } = useContext(userContext);

  const personalization = usePersonalization({
    targets: recipients,
    subject,
    body: editorContent,
    gmailAccountId: accounts?.[0]?.gmailAccountId,
    demoMode,
  });

  const variableKeys = [
    ...personalization.columns,
    ...personalization.templateKeys,
  ];

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      personalization.hasUnsavedData &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!personalization.hasUnsavedData) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [personalization.hasUnsavedData]);

  const hasLinks = (text) => {
    return /(https?:\/\/|<a\s+href=)/i.test(text);
  };

  const addRecipient = (val) => {
    const v = val.trim().replace(/,$/, "");
    if (!v) return;

    const emailExists =
      recipients.includes(v) ||
      ccRecipients.includes(v) ||
      bccRecipients.includes(v);

    if (emailExists) {
      toast.warning(`${v} is already present in To/CC/BCC.`);
      setRecipientInput("");
      return;
    }

    setRecipients((r) => [...r, v]);
    setAllTo((a) => [...a, v]);
    setRecipientInput("");
  };

  const handleRecipientKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();

      if (isValidEmail(recipientInput)) {
        addRecipient(recipientInput);
      }
    }
    if (e.key === "Tab") {
      if (isValidEmail(recipientInput)) {
        addRecipient(recipientInput);
      }
    }
  };

  const removeRecipient = (r) =>
    setRecipients((rs) => rs.filter((x) => x !== r));

  const addCCRecipient = (val) => {
    const v = val.trim().replace(/,$/, "");
    if (!v) return;

    const emailExists =
      recipients.includes(v) ||
      ccRecipients.includes(v) ||
      bccRecipients.includes(v);

    if (emailExists) {
      toast.warning(`${v} is already present in To/CC/BCC.`);
      setCCRecipientInput("");
      return;
    }

    setCCRecipients((r) => [...r, v]);
    setCCRecipientInput("");
  };

  const addBCCRecipient = (val) => {
    const v = val.trim().replace(/,$/, "");
    if (!v) return;

    const emailExists =
      recipients.includes(v) ||
      ccRecipients.includes(v) ||
      bccRecipients.includes(v);

    if (emailExists) {
      toast.warning(`${v} is already present in To/CC/BCC.`);
      setBCCRecipientInput("");
      return;
    }

    setBCCRecipients((r) => [...r, v]);
    setBCCRecipientInput("");
  };

  const handleCCRecipientKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();

      if (isValidEmail(ccRecipientInput)) {
        addCCRecipient(ccRecipientInput);
      }
    }

    if (e.key === "Tab") {
      if (isValidEmail(ccRecipientInput)) {
        addCCRecipient(ccRecipientInput);
      }
    }
  };

  const removeCCRecipient = (r) =>
    setCCRecipients((rs) => rs.filter((x) => x !== r));

  const handleBCCRecipientKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();

      if (isValidEmail(bccRecipientInput)) {
        addBCCRecipient(bccRecipientInput);
      }
    }

    if (e.key === "Tab") {
      if (isValidEmail(bccRecipientInput)) {
        addBCCRecipient(bccRecipientInput);
      }
    }
  };

  const removeBCCRecipient = (r) =>
    setBCCRecipients((rs) => rs.filter((x) => x !== r));

  const addFiles = (files) => {
    const nf = Array.from(files).filter(
      (f) => !attachments.find((a) => a.name === f.name && a.size === f.size),
    );
    setAttachments((p) => [...p, ...nf]);
  };

  const addDraftFiles = (files) => {
    const nf = files.map((f) => ({
      type: "stored",
      id: f._id,
      name: f.filename,
      size: f.size,
      mimeType: f.mimeType,
    }));
    setAttachments(nf);
  };

  const resetForm = () => {
    setRecipients([]);
    setRecipientInput("");
    setSubject("");
    setBody("");
    setEditorContent("");
    setAttachments([]);
    setDraftId(null);
    setCCRecipients([]);
    setBCCRecipients([]);
    setShowSchedule(false);
    setScheduleAt("");
    personalization.reset();
    editor?.commands.clearContent();
  };

  const getTargets = () => [
    ...new Set([
      ...recipients,
      ...(recipientInput.trim() ? [recipientInput.trim()] : []),
    ]),
  ];

  const buildFormData = (targets) => {
    const formData = new FormData();
    formData.append("gmailAccountId", accounts?.[0]?.gmailAccountId);
    formData.append("subject", subject);
    formData.append("body", editorContent);
    formData.append("to", JSON.stringify(targets));
    formData.append("cc", JSON.stringify(ccRecipients));
    formData.append("bcc", JSON.stringify(bccRecipients));
    draftId && formData.append("draftId", draftId);

    const attachmentIds = attachments?.filter((a) => a.id).map((a) => a.id);
    formData.append("attachmentIds", JSON.stringify(attachmentIds || []));

    attachments
      ?.filter((a) => a instanceof File)
      .forEach((file) => formData.append("files", file));

    return formData;
  };

  const runAction = async (action, onMissing = "reject") => {
    const targets = getTargets();
    if (!targets.length || !subject.trim() || !editorContent.trim()) return;

    if (action === "schedule") {
      const timeError = validateScheduleTime(scheduleAt);
      if (timeError) {
        toast.warning(timeError);
        return;
      }
    }

    if (demoMode) {
      toast.info(
        `Demo mode — ${action === "schedule" ? "scheduling" : "sending"} email is simulated.`,
      );
      resetForm();
      return;
    }

    setSending(true);
    try {
      if (personalization.active && personalization.usesPlaceholders && onMissing === "reject") {
        const check = await personalization.runValidation();
        if (check?.invalidPlaceholders?.length) {
          toast.error(`Fix invalid placeholders: ${check.invalidPlaceholders.join(", ")}`);
          return;
        }
        if (check?.missing?.length) {
          setMissingPrompt({ action, missing: check.missing, total: check.total });
          return;
        }
      }

      const formData = buildFormData(targets);
      personalization.appendToFormData(formData, onMissing);

      if (action === "schedule") {
        formData.append("scheduledAt", toScheduleISO(scheduleAt));
        formData.append("timezone", userTimezone());
        await scheduleEmailApi(formData);
        toast.success(`Email scheduled for ${formatScheduledAt(scheduleAt)}`);
      } else {
        formData.append("userId", accounts?.[0]?.id);
        const result = await sendEmail(formData);
        const data = result?.data;
        if (data?.personalized) {
          const hasProblems =
            data.results?.some((r) => !r.success) || data.skipped?.length > 0;
          toast[hasProblems ? "warning" : "success"](summarizeSendResult(data));
        } else {
          toast.success("Email sent successfully!");
        }
      }
      resetForm();
    } catch (error) {
      const details = error?.details;
      if (error?.status === 422 && details?.missingVariables?.length) {
        setMissingPrompt({
          action,
          missing: details.missingVariables,
          total: targets.length,
        });
      } else if (error?.status === 422 && details?.invalidPlaceholders?.length) {
        toast.error(`Fix invalid placeholders: ${details.invalidPlaceholders.join(", ")}`);
      } else {
        toast.error(error?.message || `Failed to ${action} email. Please try again.`);
      }
    } finally {
      setSending(false);
    }
  };

  const handleSchedule = () => runAction("schedule");
  const handleSend = () => runAction("send");

  const resolveMissing = (onMissing) => {
    const { action } = missingPrompt;
    setMissingPrompt(null);
    runAction(action, onMissing);
  };

  const insertIntoSubject = (key) => {
    const input = subjectRef.current;
    const token = placeholderFor(key);
    const start = input?.selectionStart ?? subject.length;
    const end = input?.selectionEnd ?? subject.length;
    setSubject(subject.slice(0, start) + token + subject.slice(end));
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const insertIntoBody = (key) =>
    editor?.chain().focus().insertContent(placeholderFor(key)).run();

  const addTargets = (emails) =>
    setRecipients((prev) => [
      ...prev,
      ...emails.filter(
        (e) => !prev.includes(e) && !ccRecipients.includes(e) && !bccRecipients.includes(e),
      ),
    ]);

  useEffect(() => {
    setAllTo([
      ...recipients,
      ...(recipientInput.trim() ? [recipientInput.trim()] : []),
    ]);
  }, [recipients, recipientInput, setAllTo]);

  useEffect(() => {
    const text = editorContent.replace(/<[^>]*>/g, "").trim();
    setCanSend(allTo.length > 0 && subject.trim() && text.length > 0);
  }, [allTo, subject, editorContent]);

  useEffect(() => {
    if (body && editorContent !== body) {
      setEditorContent(body);
      setContainsLinks(hasLinks(body));
    }
  }, [body, draftId]);

  const editor = useEditor({
    extensions: [StarterKit],
    content: editorContent,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      setEditorContent(html);
      setBody(html);
      setContainsLinks(hasLinks(html));
    },
    editorProps: {
      attributes: {
        class:
          "w-full border border-slate-200 rounded-[10px] px-[13px] py-[10px] text-[13px] min-h-[150px] outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200",
      },
    },
  });

  const isValidEmail = (email) => {
    return isEmail(email);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-y-scroll h-full shadow-sm">
      {/* Header */}
      <div className="px-[22px] py-[16px] border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-[10px]">
          <div className="w-8 h-8 rounded-[9px] bg-indigo-50 text-indigo-500 flex items-center justify-center">
            <FiEdit3 size={15} />
          </div>
          <div>
            <h2 className="text-[14px] font-bold text-slate-900">New Email</h2>
            <p className="text-[11.5px] text-slate-400">Single or mass send</p>
          </div>
        </div>

        <button
          onClick={() => setShowDraftPicker((v) => !v)}
          disabled={sending}
          className={`hover:cursor-pointer flex items-center gap-[6px] px-[12px] py-[6px] rounded-[9px] text-[12px] font-semibold border transition disabled:opacity-50 disabled:cursor-not-allowed
          ${
            showDraftPicker
              ? "bg-indigo-500 border-indigo-500 text-white"
              : "bg-indigo-50 border-indigo-200 text-indigo-500"
          }`}
        >
          <FiEdit3 size={12} />
          Use Draft
          {showDraftPicker ? (
            <FiChevronUp size={11} />
          ) : (
            <FiChevronDown size={11} />
          )}
        </button>
      </div>

      {showDraftPicker && (
        <DraftPicker
          setSubject={setSubject}
          setShowDraftPicker={setShowDraftPicker}
          addFiles={addDraftFiles}
          setDraftId={setDraftId}
          editor={editor}
        />
      )}

      <div className="px-[22px] py-[20px] flex flex-col gap-[14px]">
        <RecipientInput
          label="To"
          disabled={sending}
          recipients={recipients}
          setRecipients={setRecipients} // 🔥 ADD THIS
          removeRecipient={removeRecipient}
          recipientInput={recipientInput}
          setRecipientInput={setRecipientInput}
          handleRecipientKey={handleRecipientKey}
          addRecipient={addRecipient}
        />

        <button
          onClick={() => setShowCCBcc(!showCCBcc)}
          disabled={sending}
          className="flex items-center gap-[6px] text-[12px] font-semibold text-indigo-500 hover:text-indigo-600 transition py-[4px] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiLink2 size={12} />
          {showCCBcc ? "Hide" : "Add"} CC/BCC
          {showCCBcc ? <FiChevronUp size={11} /> : <FiChevronDown size={11} />}
        </button>

        {showCCBcc && (
          <div className="flex flex-col gap-[12px] pt-[4px] pb-[8px] border-l-2 border-indigo-200 pl-[14px]">
            <RecipientInput
              label="CC"
              variant="secondary"
              disabled={sending}
              recipients={ccRecipients}
              setRecipients={setCCRecipients}
              removeRecipient={removeCCRecipient}
              recipientInput={ccRecipientInput}
              setRecipientInput={setCCRecipientInput}
              handleRecipientKey={handleCCRecipientKey}
              addRecipient={addCCRecipient}
            />
            <RecipientInput
              label="BCC"
              variant="secondary"
              disabled={sending}
              recipients={bccRecipients}
              setRecipients={setBCCRecipients}
              removeRecipient={removeBCCRecipient}
              recipientInput={bccRecipientInput}
              setRecipientInput={setBCCRecipientInput}
              handleRecipientKey={handleBCCRecipientKey}
              addRecipient={addBCCRecipient}
            />
          </div>
        )}

        {/* Subject */}
        <div className="flex flex-col gap-[5px]">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-[5px] text-[11px] font-bold text-slate-400 uppercase tracking-[0.05em]">
              <FiType size={11} />
              Subject
            </label>
            <VariablePicker
              compact
              extraKeys={variableKeys}
              onInsert={insertIntoSubject}
              disabled={sending}
            />
          </div>
          <input
            ref={subjectRef}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Quick question about your product"
            disabled={sending}
            className="w-full border border-slate-200 rounded-[10px] px-[13px] py-[10px] text-[13px] text-slate-700 bg-white outline-none transition focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-50"
          />
        </div>

        {/* Message */}
        <div className="flex flex-col gap-[5px]">
          <label className="flex items-center gap-[5px] text-[11px] font-bold text-slate-400 uppercase tracking-[0.05em]">
            <FiAlignLeft size={11} />
            Message
          </label>
          <div className="border border-slate-200 rounded-[10px] overflow-hidden">
            <div className="flex gap-1 p-2 bg-slate-50 border-b border-slate-200">
              <button
                onClick={() => editor?.chain().focus().toggleBold().run()}
                className="px-2 py-1 bg-white rounded hover:bg-indigo-50"
              >
                B
              </button>
              <button
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                className="px-2 py-1 bg-white rounded hover:bg-indigo-50"
              >
                I
              </button>
              <div className="ml-auto">
                <VariablePicker
                  extraKeys={variableKeys}
                  onInsert={insertIntoBody}
                  disabled={sending}
                />
              </div>
            </div>
            <EditorContent editor={editor} />
          </div>
          {!containsLinks && editorContent.trim() && (
            <div className="flex items-start gap-[6px] text-[11px] text-amber-600 bg-amber-50 border border-amber-200 rounded-[8px] px-[10px] py-[8px]">
              <FiLink2 size={12} className="mt-[2px]" />
              <span>
                Click tracking works only when your email contains links. Add at
                least one link to track recipient clicks.
              </span>
            </div>
          )}
          <p className="text-right text-[11px] text-slate-300">
            {editorContent.length} chars
          </p>
        </div>

        <AttachmentUpload
          fileRef={fileRef}
          attachments={attachments}
          setAttachments={setAttachments}
          addFiles={addFiles}
          disabled={sending}
        />

        <PersonalizationPanel
          personalization={personalization}
          targets={recipients}
          subject={subject}
          body={editorContent}
          hasCcOrBcc={ccRecipients.length > 0 || bccRecipients.length > 0}
          disabled={sending}
          demoMode={demoMode}
          onAddTargets={addTargets}
          onRemoveTarget={removeRecipient}
        />

        {allTo.length > LARGE_SEND_THRESHOLD && (
          <div className="flex items-start gap-[6px] text-[11.5px] text-amber-700 bg-amber-50 border border-amber-200 rounded-[8px] px-[10px] py-[8px]">
            <FiAlertTriangle size={12} className="mt-[2px] shrink-0" />
            <span>
              You're sending to {allTo.length} people. Gmail allows about 500
              emails a day on personal accounts and 2,000 on Workspace.
            </span>
          </div>
        )}

        {showSchedule && (
          <div className="flex flex-wrap items-end gap-[10px] bg-indigo-50/60 border border-indigo-100 rounded-[10px] px-[12px] py-[10px]">
            <div className="flex flex-col gap-[5px] flex-1 min-w-[200px]">
              <label className="flex items-center gap-[5px] text-[11px] font-bold text-slate-400 uppercase tracking-[0.05em]">
                <FiClock size={11} />
                Send at ({userTimezone()})
              </label>
              <input
                type="datetime-local"
                value={scheduleAt}
                min={toLocalInputValue(new Date())}
                onChange={(e) => setScheduleAt(e.target.value)}
                disabled={sending}
                className="w-full border border-slate-200 rounded-[10px] px-[12px] py-[8px] text-[13px] text-slate-700 bg-white outline-none focus:border-indigo-500 disabled:opacity-50"
              />
            </div>
            <button
              onClick={handleSchedule}
              disabled={!canSend || !scheduleAt || sending}
              className="flex items-center gap-[7px] px-[14px] py-[8px] rounded-[10px] text-[13px] font-semibold bg-indigo-500 text-white hover:bg-indigo-600 cursor-pointer transition disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {sending ? (
                <FiRefreshCw size={13} className="animate-spin" />
              ) : (
                <FiClock size={13} />
              )}
              Schedule Send
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-[2px]">
          <span className="text-[12px] text-slate-400">
            {allTo.length > 1 && (
              <span className="flex items-center gap-[5px] text-indigo-500 font-semibold">
                <FiUsers size={13} />
                Sending to {allTo.length} people
              </span>
            )}
          </span>

          <div className="flex items-center gap-[8px]">
          <button
            onClick={() => setShowSchedule((v) => !v)}
            disabled={sending}
            className={`flex items-center gap-[7px] px-[14px] py-[8px] rounded-[10px] text-[13px] font-semibold border transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              showSchedule
                ? "bg-indigo-50 border-indigo-200 text-indigo-500"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {showSchedule ? <FiX size={13} /> : <FiClock size={13} />}
            {showSchedule ? "Cancel Schedule" : "Schedule"}
          </button>

          <button
            onClick={handleSend}
            disabled={!canSend || sending}
            className={`flex items-center gap-[7px] px-[16px] py-[8px] rounded-[10px] text-[13px] font-semibold transition
              ${
                canSend && !sending
                  ? "bg-indigo-500 text-white hover:bg-indigo-600 cursor-pointer"
                  : "bg-indigo-500 text-white opacity-45 cursor-not-allowed"
              }`}
          >
            {sending ? (
              <>
                <FiRefreshCw size={13} className="animate-spin" />
                Sending…
              </>
            ) : (
              <>
                <FiSend size={13} />
                {allTo.length > 1 ? `Send to ${allTo.length}` : "Send Email"}
              </>
            )}
          </button>
          </div>
        </div>
      </div>
      {missingPrompt && (
        <MissingValuesDialog
          missing={missingPrompt.missing}
          total={missingPrompt.total}
          onFix={() => setMissingPrompt(null)}
          onSkip={() => resolveMissing("skip")}
          onBlank={() => resolveMissing("blank")}
        />
      )}

      {blocker.state === "blocked" && (
        <ConfirmDialog
          title="Leave without sending?"
          message="Your recipient table and imported sheet values will be lost."
          confirmLabel="Leave"
          cancelLabel="Stay"
          danger
          onConfirm={() => blocker.proceed()}
          onClose={() => blocker.reset()}
        />
      )}
    </div>
  );
};

export default EmailFormCard;
