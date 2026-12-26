import { useEffect, useRef, useState } from "react";
import { FiArrowLeft, FiBold, FiEdit3, FiItalic, FiX } from "react-icons/fi";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import AttachmentZone from "./AttachmentZone.jsx";
import AttachmentList from "./AttachmentList.jsx";
import AttachmentPreviewModal from "./AttachmentPreviewModal.jsx";
import Modal, { ModalFooter, ModalHeader } from "../common/Modal.jsx";
import ConfirmDialog from "../common/ConfirmDialog.jsx";
import Button from "../common/Button.jsx";
import Badge from "../common/Badge.jsx";
import { Input, Label } from "../common/Field.jsx";
import { LIMITS } from "../../utils/limits.js";
import useBackClose from "../../hooks/useBackClose.js";

const PHONE = "(max-width: 767.98px)";
const textOf = (html) => html?.replace(/<[^>]*>/g, "").trim() ?? "";

const ToolbarButton = ({ icon: Icon, label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`flex h-9 w-9 md:h-7 md:w-7 items-center justify-center rounded transition-colors ${
      active ? "bg-paper-2 text-ink" : "text-ink-3 hover:bg-paper-2 hover:text-ink"
    }`}
  >
    <Icon size={13} />
  </button>
);

const DraftModal = ({
  modalMode,
  title,
  subject,
  body,
  attachments,
  setTitle,
  setSubject,
  setBody,
  setAttachments,
  close,
  save,
  setModalMode,
  isSaving = false,
}) => {
  const isView = modalMode === "view";
  const isEdit = modalMode === "edit";
  const [previewFile, setPreviewFile] = useState(null);
  // Phones get placeholders short enough for 320px with the 16px touch font.
  const [isPhone] = useState(() => window.matchMedia(PHONE).matches);

  // Leaving edit without saving puts the saved draft back, so the read-only view
  // never shows changes that were not saved.
  const saved = useRef(null);
  const startEdit = () => {
    saved.current = { title, subject, body, attachments };
    setModalMode("edit");
  };
  const cancelEdit = () => {
    if (saved.current) {
      setTitle(saved.current.title);
      setSubject(saved.current.subject);
      setBody(saved.current.body);
      setAttachments(saved.current.attachments);
    }
    setModalMode("view");
  };

  // Phones ask before throwing away typed text (×, ← or the phone's Back), as
  // native mail apps do. Desktop keeps its one-click Cancel.
  const [askLeave, setAskLeave] = useState(false);
  const hasUnsaved = () => {
    if (isView) return false;
    const was = isEdit ? saved.current : null;
    if (was) {
      return (
        title !== was.title ||
        subject !== was.subject ||
        body !== was.body ||
        attachments !== was.attachments
      );
    }
    return Boolean(title.trim() || subject.trim() || textOf(body) || attachments.length);
  };
  const leave = () => {
    if (isPhone && hasUnsaved()) setAskLeave(true);
    else if (isEdit) cancelEdit();
    else close();
  };
  const discard = () => {
    setAskLeave(false);
    if (isEdit) cancelEdit();
    else close();
  };

  // Phone Back closes one level at a time: the discard question, file preview,
  // then edit (back to the read-only view), then the dialog. Edit is only ever
  // opened from the view.
  useBackClose(1 + (isEdit ? 1 : 0) + (previewFile ? 1 : 0) + (askLeave ? 1 : 0), () => {
    if (askLeave) setAskLeave(false);
    else if (previewFile) setPreviewFile(null);
    else leave();
  });

  const isFormInvalid =
    !title?.trim() || !subject?.trim() || !body?.replace(/<[^>]*>/g, "").trim();

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: true,
        autolink: true,
        linkOnPaste: true,
      }),
    ],
    content: body || "",
    editable: !isView && !isSaving,
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor }) => {
      setBody(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "min-h-36 px-3 py-2.5 text-[13.5px] leading-relaxed text-ink outline-none",
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (body !== editor.getHTML()) {
      editor.commands.setContent(body || "", false);
    }
  }, [editor, body]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!isView && !isSaving);
  }, [editor, isView, isSaving]);

  const heading = isView ? "Draft" : isEdit ? "Edit draft" : "New draft";
  const attachmentCount = attachments.length
    ? `${attachments.length} attachment${attachments.length > 1 ? "s" : ""}`
    : "No attachments";

  const saveLabel = isSaving ? "Saving" : isEdit ? "Save changes" : "Save draft";

  return (
    <>
      <Modal onClose={() => !isSaving && close()} width="600px" fullScreen>
        {/* Phones: a native full-screen bar with one exit on the left (× or, while
            editing, Back to the read-only view) and the main action on the right.
            The desktop header and footer below are unchanged from md up. */}
        <header className="flex shrink-0 items-center gap-2 border-b border-line px-5 py-3 md:hidden">
          {isEdit ? (
            <Button
              variant="ghost"
              size="icon"
              icon={FiArrowLeft}
              onClick={leave}
              disabled={isSaving}
              aria-label="Cancel"
              className="-my-1.5 -ml-2 h-11 w-11"
            />
          ) : (
            <Button
              variant="ghost"
              size="icon"
              icon={FiX}
              onClick={leave}
              disabled={isSaving}
              aria-label={isView ? "Close" : "Cancel"}
              className="-my-1.5 -ml-2 h-11 w-11"
            />
          )}
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <h3 className="truncate text-[15px] font-semibold text-ink">{heading}</h3>
            {isView && <Badge>Read only</Badge>}
          </div>
          {isView ? (
            <Button variant="primary" icon={FiEdit3} onClick={startEdit}>
              Edit
            </Button>
          ) : (
            <Button variant="primary" onClick={save} loading={isSaving} disabled={isFormInvalid}>
              {saveLabel}
            </Button>
          )}
        </header>

        <div className="hidden md:contents">
          <ModalHeader title={heading} onClose={isSaving ? undefined : close}>
            {isView && (
              <div className="mt-1.5">
                <Badge>Read only</Badge>
              </div>
            )}
          </ModalHeader>
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-5 py-5 md:flex-initial">
          <div>
            <Label>Title</Label>
            {isView ? (
              <p className="text-[13.5px] font-medium text-ink max-md:[overflow-wrap:anywhere]">
                {title || <span className="font-normal text-ink-3">No title</span>}
              </p>
            ) : (
              <Input
                value={title}
                maxLength={LIMITS.draftTitle}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isPhone ? "e.g. React roles" : "e.g. React developer applications"}
                disabled={isSaving}
              />
            )}
          </div>

          <div>
            <Label>Subject</Label>
            {isView ? (
              <p className="text-[14px] font-medium text-ink max-md:[overflow-wrap:anywhere]">
                {subject || <span className="font-normal text-ink-3">No subject</span>}
              </p>
            ) : (
              <Input
                value={subject}
                maxLength={LIMITS.subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={isPhone ? "e.g. Frontend engineer" : "e.g. Application for the frontend role"}
                disabled={isSaving}
              />
            )}
          </div>

          <div>
            <Label>Body</Label>
            {isView && !textOf(body) && <p className="text-[13.5px] text-ink-3">No body</p>}
            <div
              className={`overflow-hidden rounded-md border ${isView && !textOf(body) ? "hidden" : ""} ${
                isView ? "border-line bg-paper" : "border-line focus-within:border-ink"
              }`}
            >
              {!isView && (
                <div className="flex gap-0.5 border-b border-line bg-paper px-1.5 py-1">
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
                </div>
              )}
              <EditorContent editor={editor} />
            </div>
          </div>

          <div>
            <Label>Attachments</Label>
            {isView ? (
              <AttachmentList attachment={attachments} onPreview={setPreviewFile} />
            ) : (
              <AttachmentZone
                attachments={attachments}
                onChange={setAttachments}
                disabled={isSaving}
              />
            )}
          </div>
        </div>

        <div className="hidden md:contents">
          <ModalFooter className="justify-between">
            <span className="font-mono text-[11.5px] text-ink-3">{attachmentCount}</span>
            <div className="flex gap-2">
              {isView ? (
                <>
                  <Button onClick={close}>Close</Button>
                  <Button variant="primary" icon={FiEdit3} onClick={startEdit}>
                    Edit
                  </Button>
                </>
              ) : (
                <>
                  <Button onClick={isEdit ? cancelEdit : close} disabled={isSaving}>
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    onClick={save}
                    loading={isSaving}
                    disabled={isFormInvalid}
                  >
                    {saveLabel}
                  </Button>
                </>
              )}
            </div>
          </ModalFooter>
        </div>

        <AttachmentPreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
      </Modal>

      {askLeave && (
        <ConfirmDialog
          title={isEdit ? "Discard changes?" : "Discard this draft?"}
          message={isEdit ? "Your edits to this draft won't be saved." : "What you wrote won't be saved."}
          confirmLabel="Discard"
          cancelLabel="Keep editing"
          danger
          onConfirm={discard}
          onClose={() => setAskLeave(false)}
        />
      )}
    </>
  );
};

export default DraftModal;
