import {
  FiFileText,
  FiChevronUp,
  FiChevronDown,
  FiAlignLeft,
  FiType,
  FiSend,
  FiUsers,
  FiLink2,
  FiClock,
  FiX,
  FiAlertTriangle,
  FiBold,
  FiItalic,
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
import { refreshSentRecipients } from "../../../hooks/useRecipientSuggestions.js";
import useFollowUpSteps from "../../../hooks/useFollowUpSteps.js";
import ComposeFollowUps from "../../autofollowups/ComposeFollowUps.jsx";
import { toFollowUps } from "../../../utils/autoFollowUps.js";
import usePersonalization from "../../../hooks/usePersonalization.js";
import PersonalizationPanel from "../../personalize/PersonalizationPanel.jsx";
import VariablePicker from "../../personalize/VariablePicker.jsx";
import MissingValuesDialog from "../../personalize/MissingValuesDialog.jsx";
import ConfirmDialog from "../../common/ConfirmDialog.jsx";
import Button from "../../common/Button.jsx";
import Menu from "../../common/Menu.jsx";
import { Input, Label } from "../../common/Field.jsx";
import {
  LARGE_SEND_THRESHOLD,
  extractTemplateKeys,
  placeholderFor,
  summarizeSendResult,
} from "../../../utils/personalization.js";
import { LIMITS } from "../../../utils/limits.js";
import { parseEmailList } from "../../../utils/emailList.js";
import DevDataToggle from "../../../dev/DevDataToggle.jsx";
import { useDevDataState, useDevDialog } from "../../../dev/useDevDataState.js";
import { devMissingPrompt } from "../../../dev/sheetFixtures.js";
import { composeFixtures } from "../../../dev/composeFixtures.js";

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
  const cardRef = useRef(null);

  const { accounts, demoMode } = useContext(userContext);

  const followUps = useFollowUpSteps();

  const personalization = usePersonalization({
    targets: recipients,
    subject,
    body: editorContent,
    extraBodies: followUps.enabled ? followUps.steps.map((s) => s.body) : undefined,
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

  // Adds every valid address in `text` (a pasted list works too) and leaves
  // the unreadable parts in the box. Untouched when nothing valid was found.
  const commitEmails = (text, add, setInput, notify = false) => {
    const parts = parseEmailList(text);
    const valid = parts.filter((p) => isEmail(p));
    const invalid = parts.filter((p) => !isEmail(p));
    if (notify && invalid.length) {
      toast.warning(`Not a valid email: ${invalid.join(", ")}`);
    }
    if (!valid.length) return;
    valid.forEach(add);
    setInput(invalid.join(", "));
  };

  const keyHandler = (input, add, setInput) => (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commitEmails(input, add, setInput, e.key === "Enter");
    }
    if (e.key === "Tab") commitEmails(input, add, setInput);
  };

  const handleRecipientKey = keyHandler(recipientInput, addRecipient, setRecipientInput);
  const commitRecipients = (text, notify) =>
    commitEmails(text, addRecipient, setRecipientInput, notify);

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

  const handleCCRecipientKey = keyHandler(ccRecipientInput, addCCRecipient, setCCRecipientInput);
  const commitCCRecipients = (text, notify) =>
    commitEmails(text, addCCRecipient, setCCRecipientInput, notify);

  const removeCCRecipient = (r) =>
    setCCRecipients((rs) => rs.filter((x) => x !== r));

  const handleBCCRecipientKey = keyHandler(bccRecipientInput, addBCCRecipient, setBCCRecipientInput);
  const commitBCCRecipients = (text, notify) =>
    commitEmails(text, addBCCRecipient, setBCCRecipientInput, notify);

  const removeBCCRecipient = (r) =>
    setBCCRecipients((rs) => rs.filter((x) => x !== r));

  const usedEmails = [...recipients, ...ccRecipients, ...bccRecipients];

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
      url: f.url,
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
    followUps.clear();
    editor?.commands.clearContent();
  };

  const pendingRecipient = isEmail(recipientInput.trim()) ? [recipientInput.trim()] : [];

  const getTargets = () => [...new Set([...recipients, ...pendingRecipient])];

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

    if (followUps.enabled && !followUps.check()) return;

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
      if (followUps.enabled) {
        formData.append(
          "followUps",
          JSON.stringify(toFollowUps(followUps.steps, followUps.remindBefore)),
        );
      }

      if (action === "schedule") {
        formData.append("scheduledAt", toScheduleISO(scheduleAt));
        formData.append("timezone", userTimezone());
        await scheduleEmailApi(formData);
        toast.success(
          `Email scheduled for ${formatScheduledAt(scheduleAt)}${followUps.enabled ? ", with automatic follow-ups" : ""}`,
        );
      } else {
        formData.append("userId", accounts?.[0]?.id);
        const result = await sendEmail(formData);
        refreshSentRecipients();
        const data = result?.data;
        const hasProblems =
          data?.results?.some((r) => !r.success) || data?.skipped?.length > 0;
        // Sent, but not saved on the server: that person's follow-ups can't go out.
        const unsaved = data?.results?.filter((r) => r.success && r.warning).length || 0;
        const followUpNote = followUps.enabled && !unsaved ? " Automatic follow-ups are on." : "";
        if (data?.personalized || hasProblems) {
          toast[hasProblems ? "warning" : "success"](
            `${summarizeSendResult(data)}.${followUpNote}`,
          );
        } else {
          toast.success(followUpNote ? `Email sent.${followUpNote}` : "Email sent successfully!");
        }
        if (followUps.enabled && unsaved) {
          toast.warning(
            `Follow-ups won't go out to ${unsaved} ${unsaved === 1 ? "person" : "people"}, because the email was sent but couldn't be saved.`,
          );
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
    const { action, dev } = missingPrompt;
    setMissingPrompt(null);
    if (dev) return; // dev-only preview of the dialog: never sends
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
      ...(isEmail(recipientInput.trim()) ? [recipientInput.trim()] : []),
    ]);
  }, [recipients, recipientInput, setAllTo]);

  useEffect(() => {
    const text = editorContent.replace(/<[^>]*>/g, "").trim();
    setCanSend(allTo.length > 0 && subject.trim() && text.length > 0);
  }, [allTo, subject, editorContent]);

  useEffect(() => {
    if (body) {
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
        class: "w-full px-3 py-2.5 text-[13.5px] leading-relaxed text-ink min-h-44 outline-none",
      },
    },
  });

  // Dev-only: /break-ui fixtures fill the form through its own state.
  const devData = useDevDataState();
  useEffect(() => {
    if (!import.meta.env.DEV || !editor) return;
    const f = devData ? composeFixtures()[devData] : composeFixtures().empty;
    setRecipients(f.recipients);
    setRecipientInput(f.recipientInput);
    setCCRecipients(f.cc);
    setBCCRecipients(f.bcc);
    setShowCCBcc(f.cc.length + f.bcc.length > 0);
    setSubject(f.subject);
    setBody(f.body);
    setEditorContent(f.body);
    editor.commands.setContent(f.body);
    setContainsLinks(hasLinks(f.body));
    setAttachments(f.attachments);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devData, editor]);

  // Dev-only: ?dialog=missing opens the missing-values dialog with the fixture's
  // recipients, so it can be reviewed without sending anything.
  const devDialog = useDevDialog();
  useEffect(() => {
    if (!import.meta.env.DEV || devDialog !== "missing") return;
    const f = composeFixtures()[devData];
    setMissingPrompt(devMissingPrompt(f.recipients, extractTemplateKeys(f.subject, f.body)));
  }, [devDialog, devData]);

  const plainText = editor ? editor.getText() : "";

  const toolButton =
    "flex h-9 w-9 items-center justify-center rounded text-ink-2 md:h-7 md:w-7 hover:bg-paper-2 hover:text-ink disabled:opacity-40";

  return (
    // Below md the card grows and the page (<main>) scrolls, so the header sticks to the
    // top of the screen; from md up the card scrolls itself, as before. scroll-mt-16 on
    // every field: one focused by Tab or the keyboard's next button never lands under
    // that header (scroll-pt can't be used: <main> is shared by every page).
    <div ref={cardRef} className="flex flex-col rounded-lg border border-line bg-surface md:h-full md:overflow-y-auto [&_*]:scroll-mt-16 md:[&_*]:scroll-mt-0">
      {/* On phones the header sticks and holds Send, so it's always in reach; the
          footer below is desktop only. -top-5 cancels <main>'s py-5, which sticky
          offsets count from, so nothing shows above the header. */}
      <div className="sticky -top-5 z-10 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line bg-surface px-5 md:static md:gap-3">
        <div className="flex items-baseline gap-2">
          <h2 className="whitespace-nowrap text-[14px] font-semibold text-ink">New email</h2>
          <span className="hidden text-[12.5px] text-ink-3 sm:inline">Single or mass send</span>
        </div>
        <div className="hidden md:flex">
          <Button
            size="sm"
            icon={FiFileText}
            onClick={() => setShowDraftPicker((v) => !v)}
            disabled={sending}
            aria-expanded={showDraftPicker}
            className={showDraftPicker ? "border-ink" : ""}
          >
            Use draft
            {showDraftPicker ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />}
          </Button>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          {/* size md (36px): a phone tap target; this row is phone only. From 1,000
              recipients the icon goes, so "Send to 1,284" fits beside the title at 320px. */}
          <Button
            variant="primary"
            icon={allTo.length < 1000 ? FiSend : undefined}
            onClick={handleSend}
            loading={sending}
            disabled={!canSend}
          >
            {sending ? "Sending…" : allTo.length > 1 ? `Send to ${allTo.length.toLocaleString()}` : "Send"}
          </Button>
          <Menu
            label="More compose actions"
            disabled={sending}
            items={[
              // The menu is far from what it opens, so bring that into view. The page
              // goes to the very top: from there the browser's scroll anchoring can't
              // push the list up under the header as the drafts load in.
              {
                label: showDraftPicker ? "Hide drafts" : "Use a draft",
                icon: FiFileText,
                onSelect: () => {
                  setShowDraftPicker((v) => !v);
                  if (!showDraftPicker) cardRef.current?.closest("main")?.scrollTo({ top: 0 });
                },
              },
              {
                label: showSchedule ? "Cancel schedule" : "Schedule send",
                icon: showSchedule ? FiX : FiClock,
                onSelect: () => {
                  setShowSchedule((v) => !v);
                  if (showSchedule) return;
                  requestAnimationFrame(() => {
                    const input = document.getElementById("compose-schedule");
                    input?.scrollIntoView({ block: "center" });
                    input?.focus({ preventScroll: true });
                  });
                },
              },
            ]}
          />
        </div>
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

      <div className="flex flex-col gap-5 px-5 py-5">
        <div className="flex flex-col gap-2">
          <RecipientInput
            label="To"
            disabled={sending}
            recipients={recipients}
            setRecipients={setRecipients}
            removeRecipient={removeRecipient}
            recipientInput={recipientInput}
            setRecipientInput={setRecipientInput}
            handleRecipientKey={handleRecipientKey}
            onCommit={commitRecipients}
            usedEmails={usedEmails}
          />
          <button
            type="button"
            onClick={() => setShowCCBcc(!showCCBcc)}
            disabled={sending}
            aria-expanded={showCCBcc}
            className="-my-2 flex w-fit items-center gap-1.5 py-2 text-[12.5px] font-medium text-ink-2 underline-offset-4 md:my-0 md:py-0 hover:text-ink hover:underline disabled:opacity-50"
          >
            {showCCBcc ? "Hide" : "Add"} CC / BCC
            {showCCBcc ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />}
          </button>
        </div>

        {showCCBcc && (
          <div className="flex flex-col gap-4 border-l-2 border-line pl-4">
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
              onCommit={commitCCRecipients}
              usedEmails={usedEmails}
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
              onCommit={commitBCCRecipients}
              usedEmails={usedEmails}
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="compose-subject" className="label-caps flex items-center gap-1.5">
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
          <Input
            id="compose-subject"
            ref={subjectRef}
            value={subject}
            maxLength={LIMITS.subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Frontend engineer"
            disabled={sending}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="label-caps flex items-center gap-1.5">
            <FiAlignLeft size={11} />
            Message
          </span>
          <div className="overflow-hidden rounded-md border border-line transition-colors focus-within:border-ink">
            <div className="flex items-center gap-0.5 border-b border-line bg-paper p-1">
              <button
                type="button"
                aria-label="Bold"
                onClick={() => editor?.chain().focus().toggleBold().run()}
                disabled={sending}
                className={toolButton}
              >
                <FiBold size={13} />
              </button>
              <button
                type="button"
                aria-label="Italic"
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                disabled={sending}
                className={toolButton}
              >
                <FiItalic size={13} />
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
          <div className="flex items-start justify-between gap-4">
            {!containsLinks && plainText.trim() ? (
              <p className="flex items-start gap-1.5 text-[12px] leading-relaxed text-warn">
                <FiLink2 size={12} className="mt-0.5 shrink-0" />
                Click tracking only works when your email has a link. Add one to see who clicks.
              </p>
            ) : (
              <span />
            )}
            <span className="shrink-0 font-mono text-[11px] text-ink-3">
              {plainText.length.toLocaleString()} {plainText.length === 1 ? "char" : "chars"}
            </span>
          </div>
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

        <ComposeFollowUps
          series={followUps}
          subject={subject}
          body={editorContent}
          from={showSchedule && scheduleAt ? scheduleAt : new Date()}
          recipientCount={allTo.length}
          variableKeys={variableKeys}
          disabled={sending}
        />

        {allTo.length > LARGE_SEND_THRESHOLD && (
          <p className="flex items-start gap-2 rounded-md border border-warn/25 bg-warn-tint px-3 py-2.5 text-[12.5px] leading-relaxed text-warn">
            <FiAlertTriangle size={13} className="mt-0.5 shrink-0" />
            You&apos;re sending to {allTo.length.toLocaleString()} people. Gmail allows about 500 emails a day on
            personal accounts and 2,000 on Workspace.
          </p>
        )}

        {showSchedule && (
          <div className="animate-rise flex flex-wrap items-end gap-3 rounded-md border border-line bg-paper p-3">
            <div className="min-w-52 flex-1">
              <Label htmlFor="compose-schedule" hint={userTimezone()}>
                <span className="inline-flex items-center gap-1.5">
                  <FiClock size={12} /> Send at
                </span>
              </Label>
              <Input
                id="compose-schedule"
                type="datetime-local"
                value={scheduleAt}
                min={toLocalInputValue(new Date())}
                onChange={(e) => setScheduleAt(e.target.value)}
                disabled={sending}
              />
            </div>
            <Button
              variant="primary"
              icon={FiClock}
              onClick={handleSchedule}
              loading={sending}
              disabled={!canSend || !scheduleAt}
            >
              Schedule send
            </Button>
          </div>
        )}
      </div>

      <div className="mt-auto hidden shrink-0 items-center justify-between gap-3 border-t border-line bg-paper px-5 py-3 md:flex">
        <span className="flex items-center gap-1.5 text-[12.5px] text-ink-2">
          {allTo.length > 1 && (
            <>
              <FiUsers size={13} className="text-ink-3" />
              Sending to <span className="font-mono">{allTo.length.toLocaleString()}</span> people
            </>
          )}
        </span>

        <div className="flex items-center gap-2">
          <Button
            icon={showSchedule ? FiX : FiClock}
            onClick={() => setShowSchedule((v) => !v)}
            disabled={sending}
          >
            {showSchedule ? "Cancel schedule" : "Schedule"}
          </Button>
          <Button
            variant="primary"
            icon={FiSend}
            onClick={handleSend}
            loading={sending}
            disabled={!canSend}
          >
            {sending ? "Sending…" : allTo.length > 1 ? `Send to ${allTo.length.toLocaleString()}` : "Send email"}
          </Button>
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

      {import.meta.env.DEV && <DevDataToggle />}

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
