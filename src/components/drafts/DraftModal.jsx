import { useEffect, useState } from "react";
import { FiBold, FiEdit3, FiItalic } from "react-icons/fi";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import AttachmentZone from "./AttachmentZone.jsx";
import AttachmentList from "./AttachmentList.jsx";
import AttachmentPreviewModal from "./AttachmentPreviewModal.jsx";
import Modal, { ModalFooter, ModalHeader } from "../common/Modal.jsx";
import Button from "../common/Button.jsx";
import Badge from "../common/Badge.jsx";
import { Input, Label } from "../common/Field.jsx";
import { LIMITS } from "../../utils/limits.js";

const ToolbarButton = ({ icon: Icon, label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`flex h-7 w-7 items-center justify-center rounded transition-colors ${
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

  return (
    <Modal onClose={() => !isSaving && close()} width="600px">
      <ModalHeader title={heading} onClose={isSaving ? undefined : close}>
        {isView && (
          <div className="mt-1.5">
            <Badge>Read only</Badge>
          </div>
        )}
      </ModalHeader>

      <div className="flex flex-col gap-5 overflow-y-auto px-5 py-5">
        <div>
          <Label>Title</Label>
          {isView ? (
            <p className="text-[13.5px] font-medium text-ink">
              {title || <span className="font-normal text-ink-3">No title</span>}
            </p>
          ) : (
            <Input
              value={title}
              maxLength={LIMITS.draftTitle}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. React developer applications"
              disabled={isSaving}
            />
          )}
        </div>

        <div>
          <Label>Subject</Label>
          {isView ? (
            <p className="text-[14px] font-medium text-ink">
              {subject || <span className="font-normal text-ink-3">No subject</span>}
            </p>
          ) : (
            <Input
              value={subject}
              maxLength={LIMITS.subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Application for the frontend role"
              disabled={isSaving}
            />
          )}
        </div>

        <div>
          <Label>Body</Label>
          <div
            className={`overflow-hidden rounded-md border ${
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

      <ModalFooter className="justify-between">
        <span className="font-mono text-[11.5px] text-ink-3">{attachmentCount}</span>
        <div className="flex gap-2">
          {isView ? (
            <>
              <Button onClick={close}>Close</Button>
              <Button variant="primary" icon={FiEdit3} onClick={() => setModalMode("edit")}>
                Edit
              </Button>
            </>
          ) : (
            <>
              <Button onClick={isEdit ? () => setModalMode("view") : close} disabled={isSaving}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={save}
                loading={isSaving}
                disabled={isFormInvalid}
              >
                {isSaving ? "Saving" : isEdit ? "Save changes" : "Save draft"}
              </Button>
            </>
          )}
        </div>
      </ModalFooter>

      <AttachmentPreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
    </Modal>
  );
};

export default DraftModal;
