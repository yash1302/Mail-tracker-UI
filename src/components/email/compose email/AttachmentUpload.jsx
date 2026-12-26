import { FiPaperclip, FiFile, FiX } from "react-icons/fi";
import FileName from "../../common/FileName.jsx";

const AttachmentUpload = ({ attachments, setAttachments, fileRef, addFiles, disabled = false }) => (
  <div>
    <p className="label-caps mb-2 flex items-center gap-1.5">
      <FiPaperclip size={11} /> Attachments
    </p>

    <button
      type="button"
      onClick={() => fileRef.current?.click()}
      disabled={disabled}
      className="w-full rounded-md border border-dashed border-line-strong bg-paper py-3 text-center text-[13px] text-ink-3 transition-colors hover:border-ink-3 hover:text-ink-2 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {disabled ? (
        "Sending…"
      ) : (
        <>
          <span className="md:hidden">Tap</span>
          <span className="hidden md:inline">Click</span> to attach files
        </>
      )}
    </button>
    <input
      ref={fileRef}
      type="file"
      multiple
      disabled={disabled}
      className="hidden"
      onChange={(e) => addFiles(e.target.files)}
    />

    {attachments.length > 0 && (
      <div className={`mt-2 flex flex-wrap gap-1.5 ${disabled ? "opacity-50" : ""}`}>
        {attachments.map((f, i) => (
          <span
            key={i}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line bg-surface pl-2 pr-1 text-[12px] text-ink-2"
          >
            <FiFile size={12} className="text-ink-3" />
            <FileName name={f.name} className="max-w-48" />
            <button
              type="button"
              aria-label={`Remove ${f.name}`}
              onClick={() => setAttachments((a) => a.filter((_, j) => j !== i))}
              disabled={disabled}
              className="flex h-5 w-5 items-center justify-center rounded text-ink-3 hover:bg-paper-2 hover:text-ink disabled:pointer-events-none"
            >
              <FiX size={12} />
            </button>
          </span>
        ))}
      </div>
    )}
  </div>
);

export default AttachmentUpload;
