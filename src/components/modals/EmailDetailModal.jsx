import {
  FiX,
  FiArrowLeft,
  FiSend,
  FiCheck,
  FiPaperclip,
  FiFileText,
  FiChevronDown,
  FiChevronUp,
  FiFile,
  FiTrash2,
  FiDownload,
  FiExternalLink,
  FiZap,
  FiBold,
  FiItalic,
  FiLoader,
  FiUpload,
  FiUser,
} from "react-icons/fi";
import {
  generateAIReplyApi,
  getAutoFollowUpsApi,
  getFollowUpsApi,
  markFollowUpRepliedApi,
  sendFollowupApi,
} from "../../utils/api.utils.js";
import { getThreadGmailUrl, hasRecordedReply } from "../../utils/replies.js";
import { Fragment, useCallback, useContext, useLayoutEffect, useRef, useState } from "react";
import { userContext } from "../../context/userContext.js";
import { toast } from "react-toastify";
import ReplyCheckDialog from "../followups/ReplyCheckDialog.jsx";
import AutoFollowUpCard from "../autofollowups/AutoFollowUpCard.jsx";
import AutoFollowUpModal from "../autofollowups/AutoFollowUpModal.jsx";
import DraftPicker from "../email/compose email/DraftPicker.jsx";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import VariablePicker from "../personalize/VariablePicker.jsx";
import { placeholderFor } from "../../utils/personalization.js";
import Avatar from "../common/Avatar.jsx";
import Badge from "../common/Badge.jsx";
import Button from "../common/Button.jsx";
import Menu from "../common/Menu.jsx";
import EmailText from "../common/EmailText.jsx";
import EmptyState from "../common/EmptyState.jsx";
import { Input } from "../common/Field.jsx";
import FileName from "../common/FileName.jsx";
import { sanitizeHtml } from "../../utils/sanitizeHtml.js";
import { formatCount, toDate } from "../../utils/recipient.js";
import { LIMITS } from "../../utils/limits.js";
import useBackClose from "../../hooks/useBackClose.js";
import { useDevMail } from "../../dev/mailFixtures.js";
import MailDataToggle from "../../dev/MailDataToggle.jsx";

const ALLOWED_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "txt",
  "csv",
  "zip",
  "jpg",
  "jpeg",
  "png",
  "gif",
];
const MAX_FILE_SIZE = 25 * 1024 * 1024;

const formatFileSize = (bytes) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

const getFileExtension = (filename) => filename.split(".").pop().toLowerCase();

const BODY_CLASSES =
  "text-[13.5px] leading-relaxed text-ink-2 max-md:[overflow-wrap:anywhere] [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1 [&_strong]:font-semibold [&_strong]:text-ink [&_a]:text-info [&_a]:underline";

// Keeps inline-styled bold text (Outlook, Gmail) bold, then sanitizes. The
// parsed document is inert, so nothing in it runs before sanitizeHtml.
const cleanHtml = (html = "") => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.body.querySelectorAll("[style]").forEach((el) => {
    if (/font-weight\s*:\s*(bold|bolder|[5-9]00)/i.test(el.getAttribute("style"))) {
      const strong = doc.createElement("strong");
      strong.append(...el.childNodes);
      el.replaceWith(strong);
    }
  });
  return sanitizeHtml(doc.body.innerHTML).trim();
};

const ToolbarButton = ({ icon: Icon, label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    aria-pressed={active}
    className={`flex h-9 w-9 items-center justify-center rounded transition-colors md:h-7 md:w-7 ${
      active ? "bg-paper-2 text-ink" : "text-ink-3 hover:bg-paper-2 hover:text-ink"
    }`}
  >
    <Icon size={14} />
  </button>
);

const messageKind = (item) => {
  if (item.direction === "incoming") return "Reply";
  if (item.type === "followup") return "Follow-up";
  if (item.type === "initial") return "Original";
  return "Sent";
};

// Phones: "Sep 14, 1:33 PM" (year only when it isn't this year), so the date and
// "You · Follow-up" share one line at 320px. Desktop keeps the full date.
const shortDate = (date) =>
  date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    ...(date.getFullYear() !== new Date().getFullYear() && { year: "numeric" }),
    hour: "numeric",
    minute: "2-digit",
  });

// '"Name" <a@b.com>' -> { name, address }; a bare address has no name.
const parseFrom = (from = "") => {
  const m = from.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  return m ? { name: m[1].trim(), address: m[2].trim() } : { name: "", address: from.trim() };
};

// Phones: long threads show the first message and the last 3, with the rest
// behind one tap (as native mail apps do). Desktop shows them all.
const PHONE_THREAD_EDGE = 3;

// "Re: X" once, never "Re: Re: X"; nothing for an empty subject.
const replySubject = (subject = "") =>
  !subject.trim() ? "" : /^re:/i.test(subject.trim()) ? subject.trim() : `Re: ${subject}`;

// Phones: a folded body fades out at the bottom, so the last half-visible line
// doesn't sit cut off against "Show full message".
const FADE = "max-md:[mask-image:linear-gradient(to_bottom,black_55%,transparent)]";

const ThreadItem = ({ item, gmailUrl, className = "" }) => {
  const [expandedAttachments, setExpandedAttachments] = useState(false);
  const [expandedBody, setExpandedBody] = useState(false);
  const { demoMode } = useContext(userContext);

  const isIncoming = item.direction === "incoming";
  const attachmentCount = item.attachmentsMeta?.length || 0;
  const sentAt = toDate(item.sentAt || item.timestamp);
  const opens = item.opensCount || 0;
  const clicks = item.clicksCount || 0;
  const sender = parseFrom(item.from);

  // "Show full message" only when the collapsed body actually hides something,
  // whatever its length in characters.
  const bodyRef = useRef(null);
  const [clipped, setClipped] = useState(false);
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (el && !expandedBody) setClipped(el.scrollHeight > el.clientHeight + 1);
  }, [item.htmlBody, item.message, expandedBody]);

  const handleAttachmentClick = (e) => {
    if (!demoMode) return;
    e.preventDefault();
    toast.info("Demo mode — file download is simulated.");
  };

  return (
    <article
      className={`rounded-lg border border-line border-l-[3px] bg-surface px-4 py-3.5 ${
        isIncoming ? "border-l-ok" : "border-l-ink"
      } ${className}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="label-caps max-md:min-w-0 max-md:truncate">
          <span className={isIncoming ? "text-ok" : "text-ink"}>
            {isIncoming ? "Reply" : "You"}
          </span>
          {!isIncoming && ` · ${messageKind(item)}`}
        </p>
        {sentAt && (
          <span className="shrink-0 font-mono text-[11px] text-ink-3">
            <span className="md:hidden">{shortDate(sentAt)}</span>
            <span className="max-md:hidden">{sentAt.toLocaleString()}</span>
          </span>
        )}
      </div>

      {isIncoming && item.from && (
        <>
          <p className="mt-1 truncate font-mono text-[11.5px] text-ink-3 max-md:hidden" title={item.from}>{item.from}</p>
          {/* Phones: the sender's name, then the address cut in the middle. */}
          <div className="mt-1 font-mono text-[11.5px] text-ink-3 md:hidden">
            {sender.name && <p className="truncate">{sender.name}</p>}
            {sender.address && (
              <p className="flex">
                <EmailText email={sender.address} />
              </p>
            )}
          </div>
        </>
      )}

      {item.subject && (
        <p dir="auto" className="mt-2 text-[13.5px] font-semibold text-ink">{item.subject}</p>
      )}

      {item.htmlBody ? (
        <div
          ref={bodyRef}
          dir="auto"
          className={`mt-1.5 ${BODY_CLASSES} ${expandedBody ? "" : "max-h-20 overflow-hidden"} ${clipped && !expandedBody ? FADE : ""}`}
          dangerouslySetInnerHTML={{ __html: cleanHtml(item.htmlBody) }}
        />
      ) : (
        // Plain-text replies: keep their line breaks; React escapes the text.
        <div
          ref={bodyRef}
          dir="auto"
          className={`mt-1.5 whitespace-pre-line ${BODY_CLASSES} ${expandedBody ? "" : "max-h-20 overflow-hidden"} ${clipped && !expandedBody ? FADE : ""}`}
        >
          {item.message || ""}
        </div>
      )}

      {(clipped || expandedBody) && (
        <button
          onClick={() => setExpandedBody(!expandedBody)}
          className="mt-1 text-[12px] font-medium text-ink underline decoration-line-strong underline-offset-2 hover:decoration-ink max-md:-mt-2 max-md:-mb-3 max-md:py-3"
        >
          {expandedBody ? "Show less" : "Show full message"}
        </button>
      )}

      {attachmentCount > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setExpandedAttachments(!expandedAttachments)}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-2 hover:text-ink max-md:-my-3 max-md:py-3"
          >
            <FiPaperclip size={12} />
            {attachmentCount} attachment{attachmentCount > 1 ? "s" : ""}
            {expandedAttachments ? <FiChevronUp size={12} /> : <FiChevronDown size={12} />}
          </button>

          {expandedAttachments && (
            <div className="mt-2 flex flex-col gap-1.5">
              {item.attachmentsMeta.map((file, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 rounded-md border border-line bg-paper px-2.5 py-1.5"
                >
                  <p className="flex min-w-0 items-center gap-2 text-[12px] text-ink-2">
                    <FiFile size={12} className="shrink-0 text-ink-3" />
                    <FileName name={file.filename} />
                  </p>
                  {file.url ? (
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={handleAttachmentClick}
                      title="Download attachment"
                      aria-label={`Download ${file.filename}`}
                      className="-my-2 -mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink md:m-0 md:h-6 md:w-6"
                    >
                      <FiDownload size={13} />
                    </a>
                  ) : (
                    gmailUrl && (
                      <Button size="sm" variant="ghost" icon={FiExternalLink} href={gmailUrl}>
                        Open in Gmail
                      </Button>
                    )
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!isIncoming && (
        <p className="mt-3 border-t border-line pt-2 font-mono text-[11px] text-ink-3">
          {`${formatCount(opens)} open${opens === 1 ? "" : "s"} · ${formatCount(clicks)} click${clicks === 1 ? "" : "s"}`}
        </p>
      )}
    </article>
  );
};

const EmailDetailModal = ({
  viewMail: viewMailProp,
  setViewMail,
  handleGetSentEmails,
  forceCompose = false,
  onFollowupSent,
}) => {
  // Dev only: ?mail=<state> swaps in a /break-ui fixture (src/dev/mailFixtures.js).
  const viewMail = useDevMail(viewMailProp);
  const replyRecorded = hasRecordedReply(viewMail);
  // Without an address there is no one to follow up with: open the thread.
  const [mode, setMode] = useState(
    forceCompose && !replyRecorded && viewMail.email ? "compose" : "thread",
  );
  const [subject, setSubject] = useState("");
  const [showReplyCheck, setShowReplyCheck] = useState(false);
  const [markingReplied, setMarkingReplied] = useState(false);
  const subjectRef = useRef(null);
  const [attachments, setAttachments] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [attachmentError, setAttachmentError] = useState("");
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [showDraftPicker, setShowDraftPicker] = useState(false);
  const [draftId, setDraftId] = useState(null);
  const fileRef = useRef(null);
  const composeBodyRef = useRef(null);
  const { accounts, demoMode } = useContext(userContext);
  const [generatingAiReply, setGeneratingAiReply] = useState(false);
  const [showEarlier, setShowEarlier] = useState(false);
  const [auto, setAuto] = useState(viewMail?.autoFollowUp ?? null);
  const [editingAuto, setEditingAuto] = useState(false);
  // The automatic follow-ups dialog opens on top and shares this popup's Back.
  const [autoLevels, setAutoLevels] = useState(0);
  const autoBack = useRef(null);
  const nestedBack = useCallback((levels, onBack) => {
    autoBack.current = onBack;
    setAutoLevels(levels);
  }, []);

  const editor = useEditor({
    extensions: [StarterKit],
    content: "",
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        class: `min-h-36 w-full px-3 py-2.5 outline-none ${BODY_CLASSES} text-ink`,
      },
    },
  });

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

  const closeCompose = () => {
    if (forceCompose) return setViewMail(null);
    setMode("thread");
    setSubject("");
    setAttachments([]);
  };

  // Phones: Back closes the reply check, then the follow-up form (back to the
  // thread), then the popup.
  const composeLevel = mode === "compose" && !forceCompose;
  useBackClose(viewMail ? 1 + (composeLevel ? 1 : 0) + (showReplyCheck ? 1 : 0) + autoLevels : 0, () => {
    if (autoLevels) autoBack.current?.();
    else if (showReplyCheck) setShowReplyCheck(false);
    else if (composeLevel) closeCompose();
    else setViewMail(null);
  });

  if (!viewMail) return null;

  const threadItems = (viewMail.messages || [])
    .map((m) => ({
      ...m,
      timestamp: m.sentAt,
    }))
    .sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt));
  // Phones: messages between the first and the last 3 stay folded until asked
  // (only when that hides at least 2).
  const hidden = threadItems.length - 1 - PHONE_THREAD_EDGE;
  const foldedCount = showEarlier || hidden < 2 ? 0 : hidden;
  const isFolded = (idx) => idx > 0 && idx <= foldedCount;
  const recipientTitle = viewMail.name || viewMail.email || "Unknown recipient";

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

  const validateAndAddFiles = (files) => {
    setAttachmentError("");
    const errors = [];
    const validFiles = [];

    Array.from(files).forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name} exceeds 25MB limit`);
        return;
      }
      if (!ALLOWED_EXTENSIONS.includes(getFileExtension(file.name))) {
        errors.push(`${file.name} type not allowed`);
        return;
      }
      if (attachments.some((a) => a.name === file.name)) {
        errors.push(`${file.name} already attached`);
        return;
      }
      validFiles.push(file);
    });

    if (errors.length) setAttachmentError(errors[0]);
    if (validFiles.length) setAttachments((a) => [...a, ...validFiles]);
  };

  const handleSend = async ({ replyChecked = false } = {}) => {
    if (demoMode) {
      toast.info("Demo mode — sending follow-up is simulated.");
      return;
    }
    const html = editor?.getHTML();
    if (!subject.trim() || !editor?.getText().trim()) return;
    if (!replyRecorded && !replyChecked) {
      setShowReplyCheck(true);
      return;
    }
    setShowReplyCheck(false);
    setSending(true);
    try {
      const initialMessage = viewMail.messages?.[0];
      const formData = new FormData();
      formData.append("gmailAccountId", accounts?.[0]?.gmailAccountId);
      formData.append("userId", accounts?.[0]?.id);
      formData.append("subject", subject);
      formData.append("body", html);
      formData.append("to", JSON.stringify([viewMail.email]));
      formData.append("cc", JSON.stringify([]));
      formData.append("bcc", JSON.stringify([]));

      formData.append("messageId", initialMessage?.id);

      if (draftId) formData.append("draftId", draftId);

      const attachmentIds = attachments
        .filter((a) => a.type === "stored" && a.id)
        .map((a) => a.id);
      formData.append("attachmentIds", JSON.stringify(attachmentIds || []));

      const newFiles = attachments.filter((a) => a instanceof File);
      newFiles.forEach((file) => formData.append("files", file));

      const result = await sendFollowupApi(formData);
      const outcome = result?.data ?? result;
      if (outcome?.success === false) {
        const missing = outcome.details?.missingVariables
          ?.map((m) => `${m.email}: ${m.missing.join(", ")}`)
          .join("; ");
        toast.error(
          missing
            ? `${outcome.message || "Missing personalization values"} (${missing})`
            : outcome.message || "Failed to send follow-up.",
        );
        return;
      }
      if (handleGetSentEmails) await handleGetSentEmails();
      if (forceCompose) onFollowupSent?.();
      editor?.commands.clearContent();
      setSentSuccess(true);
      setTimeout(() => {
        setViewMail(null);
        setMode("thread");
      }, 1500);
    } catch (_error) {
      console.error(_error);
      toast.error("Failed to send follow-up.");
    } finally {
      setSending(false);
    }
  };

  const findFollowUpId = async () => {
    if (viewMail.followUpId) return viewMail.followUpId;
    const result = await getFollowUpsApi(
      accounts?.[0]?.id,
      accounts?.[0]?.gmailAccountId,
    );
    return result?.data?.data?.find((f) => f.threadId === viewMail.threadId)
      ?.followUpId;
  };

  const handleTheyReplied = async () => {
    setMarkingReplied(true);
    try {
      const followUpId = await findFollowUpId();
      if (!followUpId) {
        toast.error("No follow-up found for this thread. Nothing was sent.");
        return;
      }
      await markFollowUpRepliedApi(followUpId);
      toast.success("Marked as replied. No follow-up was sent.");
      setShowReplyCheck(false);
      setViewMail(null);
      onFollowupSent?.();
      handleGetSentEmails?.();
    } catch (error) {
      console.error(error);
      toast.error("Failed to mark as replied. Nothing was sent.");
    } finally {
      setMarkingReplied(false);
    }
  };

  const refreshLists = () => {
    onFollowupSent?.();
    handleGetSentEmails?.();
  };

  // The lists behind the popup reload, but the popup shows a copy of its row, so
  // the new state of the series is read on its own.
  const handleAutoChanged = async (action) => {
    refreshLists();
    if (action === "replied") {
      setViewMail(null);
      return;
    }
    const result = await getAutoFollowUpsApi({ gmailAccountId: accounts?.[0]?.gmailAccountId });
    setAuto(result?.data?.find((x) => x.followUpId === viewMail.followUpId)?.auto ?? null);
  };

  const handleGenerateAiReply = async () => {
    try {
      if (demoMode) {
        toast.info("Demo mode — AI follow-up generation is simulated.");
        return;
      }
      setGeneratingAiReply(true);

      const response = await generateAIReplyApi({
        threadId: viewMail.threadId,
        tone: "professional",
        type: "followup",
      });
      const result = await response.data;

      if (!result.success) {
        throw new Error(result.message || "Failed to generate AI follow-up");
      }

      if (result.data.subject) {
        setSubject(result.data.subject);
      }

      editor?.commands.setContent(result.data.reply);

      toast.success("AI follow-up generated!");
    } catch (error) {
      console.error(error);

      toast.error(error.message || "Failed to generate AI follow-up");
    } finally {
      setGeneratingAiReply(false);
    }
  };

  const busy = sending || generatingAiReply;
  const canSend = subject.trim() && editor?.getText().trim() && !busy;
  return (
    <>
      <div
        onClick={() => setViewMail(null)}
        className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 md:p-4"
      >
        {/* Below md the popup fills the screen (a long task, like native compose); from
            md up it is the centred dialog, unchanged. */}
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
          className="animate-rise flex h-dvh w-full max-w-2xl flex-col overflow-hidden border-line bg-surface shadow-[0_24px_64px_rgb(23_23_26/0.18)] max-md:pad-safe md:h-auto md:max-h-[90vh] md:rounded-lg md:border"
        >
          {/* In compose mode on phones the header is the native compose bar: Back, who
              it goes to, Send and a ••• menu (the footer is desktop only). Avatar,
              status and × give way there; Back already leaves compose. */}
          {/* Phones, thread view: × sits on the left, the one exit of every full-screen
              dialog (drafts, contacts, scheduled edit); desktop keeps it on the right. */}
          <header className="flex shrink-0 items-center gap-2 border-b border-line px-5 py-4 md:gap-3">
            {mode === "compose" && (
              <Button
                variant="ghost"
                size="icon"
                icon={FiArrowLeft}
                onClick={closeCompose}
                aria-label="Back to thread"
                className="max-md:-my-1.5 max-md:-ml-2 max-md:h-11 max-md:w-11"
              />
            )}
            <Avatar
              name={viewMail.name || viewMail.email}
              fallback={<FiUser size={15} aria-hidden="true" />}
              className={mode === "compose" ? "max-md:hidden" : ""}
            />
            <div className="min-w-0 flex-1">
              <p className="label-caps">
                {mode === "thread" ? "Thread" : "New follow-up"}
              </p>
              {/* Phones, thread view: the name wraps to 2 lines (no hover tooltip);
                  the compose bar keeps it to one line beside Send. */}
              <h3
                className={`truncate text-[15px] font-semibold text-ink ${
                  mode === "thread" ? "max-md:line-clamp-2 max-md:whitespace-normal max-md:[overflow-wrap:anywhere]" : ""
                }`}
                title={recipientTitle}
              >
                {recipientTitle}
              </h3>
              {/* With no name the title already shows the address; don't repeat it. */}
              {viewMail.name && (
                <p className="truncate font-mono text-[11.5px] text-ink-3 max-md:hidden" title={viewMail.email}>{viewMail.email}</p>
              )}
              {/* Phones: cut in the middle so the domain stays visible (no hover tooltip). */}
              {viewMail.email && viewMail.name && (
                <p className="flex font-mono text-[11.5px] text-ink-3 md:hidden">
                  <EmailText email={viewMail.email} />
                </p>
              )}
            </div>
            {viewMail.status && (
              <Badge status={viewMail.status} className={mode === "compose" ? "max-md:hidden" : ""} />
            )}
            {mode === "compose" && (
              <div className="flex shrink-0 items-center gap-2 md:hidden">
                {sentSuccess ? (
                  <span className="inline-flex h-9 items-center gap-1.5 rounded-md bg-ok-tint px-3 text-[13px] font-medium text-ok">
                    <FiCheck size={14} /> Sent
                  </span>
                ) : (
                  <Button
                    variant="primary"
                    icon={FiSend}
                    loading={sending}
                    disabled={!canSend}
                    onClick={() => handleSend()}
                    aria-label={sending ? undefined : "Send follow-up"}
                  >
                    {sending ? "Sending" : "Send"}
                  </Button>
                )}
                <Menu
                  label="More follow-up actions"
                  disabled={busy}
                  items={[
                    {
                      label: "Write with AI",
                      icon: FiZap,
                      onSelect: () => {
                        composeBodyRef.current?.scrollTo({ top: 0 });
                        handleGenerateAiReply();
                      },
                    },
                    {
                      label: showDraftPicker ? "Hide drafts" : "Use a draft",
                      icon: FiFileText,
                      onSelect: () => {
                        setShowDraftPicker((v) => !v);
                        if (!showDraftPicker) composeBodyRef.current?.scrollTo({ top: 0 });
                      },
                    },
                  ]}
                />
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              icon={FiX}
              onClick={() => setViewMail(null)}
              aria-label="Close"
              className={mode === "compose" ? "max-md:hidden" : "max-md:order-first max-md:-my-1.5 max-md:-ml-2 max-md:h-11 max-md:w-11"}
            />
          </header>

          {mode === "thread" && (
            <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-paper px-5 py-4">
              {(viewMail.followUpId || demoMode) && viewMail.email && (
                <AutoFollowUpCard
                  auto={auto}
                  followUpId={viewMail.followUpId}
                  replyRecorded={replyRecorded}
                  onEdit={() => setEditingAuto(true)}
                  onChanged={handleAutoChanged}
                />
              )}
              {threadItems.length > 0 ? (
                threadItems.map((item, idx) => (
                  <Fragment key={item.id || idx}>
                    {idx === 1 && foldedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowEarlier(true)}
                        className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-line-strong text-[12.5px] font-medium text-ink-2 md:hidden"
                      >
                        <FiChevronDown size={13} />
                        Show {formatCount(foldedCount)} earlier messages
                      </button>
                    )}
                    <ThreadItem
                      item={item}
                      gmailUrl={item.gmailUrl || getThreadGmailUrl(viewMail)}
                      className={isFolded(idx) ? "max-md:hidden" : ""}
                    />
                  </Fragment>
                ))
              ) : (
                <EmptyState
                  icon={FiFileText}
                  title="No messages"
                  description="This thread has no messages to show yet."
                />
              )}
            </div>
          )}

          {mode === "compose" && (
            <div ref={composeBodyRef} className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
              {showDraftPicker && (
                <DraftPicker
                  setSubject={setSubject}
                  setShowDraftPicker={setShowDraftPicker}
                  addFiles={addDraftFiles}
                  setDraftId={setDraftId}
                  editor={editor}
                />
              )}

              <div className="rounded-md border border-line bg-paper px-3 py-2">
                <p className="label-caps">Following up on</p>
                <p
                  dir="auto"
                  className={`truncate text-[13px] max-md:line-clamp-2 max-md:whitespace-normal max-md:[overflow-wrap:anywhere] ${
                    viewMail.subject ? "text-ink-2" : "text-ink-3"
                  }`}
                  title={viewMail.subject}
                >
                  {viewMail.subject || "(no subject)"}
                </p>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="followup-subject" className="text-[12.5px] font-medium text-ink-2">
                    Subject
                  </label>
                  <VariablePicker compact onInsert={insertIntoSubject} disabled={busy} />
                </div>
                <Input
                  id="followup-subject"
                  ref={subjectRef}
                  value={subject}
                  maxLength={LIMITS.subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={busy}
                  placeholder={generatingAiReply ? "Writing a subject…" : "Follow-up subject"}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[12.5px] font-medium text-ink-2">Message</span>
                  <span className="font-mono text-[11px] text-ink-3">
                    {editor?.getText().length || 0} chars
                  </span>
                </div>
                <div className="overflow-hidden rounded-md border border-line focus-within:border-ink">
                  <div className="flex items-center gap-0.5 border-b border-line bg-paper px-1.5 py-1">
                    <ToolbarButton
                      icon={FiBold}
                      label="Bold"
                      active={editor?.isActive("bold")}
                      onClick={() => editor?.chain().focus().toggleBold().run()}
                    />
                    <ToolbarButton
                      icon={FiItalic}
                      label="Italic"
                      active={editor?.isActive("italic")}
                      onClick={() => editor?.chain().focus().toggleItalic().run()}
                    />
                    <div className="ml-auto">
                      <VariablePicker
                        onInsert={(key) =>
                          editor?.chain().focus().insertContent(placeholderFor(key)).run()
                        }
                        disabled={busy}
                      />
                    </div>
                  </div>
                  <div className="relative">
                    <EditorContent editor={editor} />
                    {generatingAiReply && (
                      <div className="absolute inset-0 flex items-center justify-center gap-2 bg-surface/85 text-[13px] text-ink-2">
                        <FiLoader size={14} className="animate-spin" />
                        Writing a follow-up from this thread…
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="text-[12.5px] font-medium text-ink-2">Attachments</span>
                  {attachments.length > 0 && (
                    <span className="font-mono text-[11px] text-ink-3">{attachments.length}</span>
                  )}
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  aria-disabled={sending}
                  onClick={() => !sending && fileRef.current?.click()}
                  onKeyDown={(e) => e.key === "Enter" && !sending && fileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    validateAndAddFiles(e.dataTransfer.files);
                  }}
                  className={`flex items-center justify-center gap-2 rounded-md border border-dashed px-3 py-3 text-[12.5px] transition-colors ${
                    dragActive
                      ? "border-ink bg-paper-2 text-ink"
                      : sending
                        ? "cursor-not-allowed border-line bg-paper text-ink-3 opacity-50"
                        : "border-line-strong bg-paper text-ink-2 hover:border-ink-3"
                  }`}
                >
                  <FiUpload size={14} />
                  {dragActive ? (
                    "Drop files here"
                  ) : (
                    <>
                      <span className="md:hidden">Tap to attach files</span>
                      <span className="hidden md:inline">Click or drag files to attach</span>
                    </>
                  )}
                  <span className="text-ink-3">· up to 25 MB</span>
                  <input
                    ref={fileRef}
                    type="file"
                    multiple
                    disabled={busy}
                    className="hidden"
                    onChange={(e) => validateAndAddFiles(e.target.files)}
                  />
                </div>

                {attachmentError && (
                  <p className="mt-2 rounded-md border border-bad/20 bg-bad-tint px-2.5 py-1.5 text-[12px] text-bad">
                    {attachmentError}
                  </p>
                )}

                {attachments.length > 0 && (
                  <div className="mt-2 flex flex-col gap-1.5">
                    {attachments.map((file, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-3 rounded-md border border-line px-2.5 py-1.5"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <FiFile size={13} className="shrink-0 text-ink-3" />
                          <FileName name={file.name} className="text-[12.5px] font-medium text-ink" />
                          <span className="shrink-0 font-mono text-[11px] text-ink-3">
                            {file.type === "stored" ? "from draft" : formatFileSize(file.size)}
                          </span>
                        </div>
                        <Button
                          variant="danger-ghost"
                          size="icon"
                          icon={FiTrash2}
                          aria-label={`Remove ${file.name}`}
                          className="max-md:-my-1.5 max-md:-mr-2 max-md:h-11 max-md:w-11"
                          disabled={busy}
                          onClick={() => setAttachments((a) => a.filter((_, j) => j !== i))}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <footer
            className={`shrink-0 items-center gap-2 border-t border-line bg-paper px-5 py-3 ${
              mode === "compose" ? "hidden md:flex" : "flex"
            }`}
          >
            {mode === "thread" ? (
              <>
                <span className="mr-auto font-mono text-[11.5px] text-ink-3">
                  {threadItems.length} message{threadItems.length !== 1 ? "s" : ""}
                </span>
                <Button onClick={() => setViewMail(null)} className="max-md:hidden">Close</Button>
                {/* No address, nothing to send a follow-up to. */}
                {!replyRecorded && viewMail.email && (
                  <Button
                    variant="primary"
                    icon={FiSend}
                    onClick={() => {
                      setMode("compose");
                      setSubject(replySubject(viewMail.subject));
                    }}
                  >
                    Write follow-up
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button
                  icon={FiZap}
                  loading={generatingAiReply}
                  disabled={sending}
                  onClick={handleGenerateAiReply}
                >
                  {generatingAiReply ? "Writing" : "Write with AI"}
                </Button>
                <Button
                  icon={FiFileText}
                  disabled={busy}
                  onClick={() => setShowDraftPicker((v) => !v)}
                >
                  Use a draft
                  {showDraftPicker ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />}
                </Button>
                <div className="ml-auto">
                  {sentSuccess ? (
                    <span className="inline-flex h-9 items-center gap-1.5 rounded-md bg-ok-tint px-3 text-[13px] font-medium text-ok">
                      <FiCheck size={14} /> Sent
                    </span>
                  ) : (
                    <Button
                      variant="primary"
                      icon={FiSend}
                      loading={sending}
                      disabled={!canSend}
                      onClick={() => handleSend()}
                    >
                      {sending ? "Sending" : "Send follow-up"}
                      {!sending && attachments.length > 0 && (
                        <span className="font-mono text-[11px] text-white/70">
                          +{attachments.length}
                        </span>
                      )}
                    </Button>
                  )}
                </div>
              </>
            )}
          </footer>
        </div>
      </div>
      {import.meta.env.DEV && <MailDataToggle />}
      {editingAuto && (
        <AutoFollowUpModal
          item={{
            followUpId: viewMail.followUpId,
            threadId: viewMail.threadId,
            to: [viewMail.email],
            subject: viewMail.subject,
            sentAt: threadItems.findLast((m) => m.direction !== "incoming")?.sentAt,
            auto,
          }}
          nestedBack={nestedBack}
          onClose={() => setEditingAuto(false)}
          onSaved={(saved) => {
            setAuto(saved?.auto ?? null);
            setEditingAuto(false);
            refreshLists();
          }}
        />
      )}
      {showReplyCheck && (
        <ReplyCheckDialog
          gmailUrl={getThreadGmailUrl(viewMail)}
          marking={markingReplied}
          onReplied={handleTheyReplied}
          onSend={() => handleSend({ replyChecked: true })}
          onClose={() => setShowReplyCheck(false)}
        />
      )}
    </>
  );
};

export default EmailDetailModal;
