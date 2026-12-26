import { useRef, useState } from "react";
import { FiDownload, FiFile, FiPaperclip, FiX } from "react-icons/fi";
import { formatBytes, isImg } from "../../utils/fileUtils.js";
import FileName from "../common/FileName.jsx";

const AttachmentZone = ({ attachments, onChange }) => {
  const ref = useRef(null);
  const [drag, setDrag] = useState(false);

  const add = (files) => {
    const nf = Array.from(files).filter(
      (f) => !attachments.find((a) => a.name === f.name && a.size === f.size),
    );
    onChange([...attachments, ...nf]);
  };

  const downloadFile = async (file) => {
    const response = await fetch(file.url);
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.filename || file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && ref.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          add(e.dataTransfer.files);
        }}
        onClick={() => ref.current?.click()}
        className={`flex items-center justify-center gap-2 rounded-md border border-dashed px-3 py-4 text-center transition-colors ${
          drag ? "border-ink bg-paper-2" : "border-line-strong bg-paper hover:bg-paper-2"
        }`}
      >
        <FiPaperclip size={14} className="text-ink-3" />
        <p className="text-[12.5px] text-ink-2">
          <span className="md:hidden">Tap to attach files</span>
          <span className="hidden md:inline">
            Drop files or <span className="font-medium text-ink underline underline-offset-2">browse</span>
          </span>
        </p>
        <span className="font-mono text-[11px] text-ink-3">up to 10 MB</span>
        <input ref={ref} type="file" multiple hidden onChange={(e) => add(e.target.files)} />
      </div>

      {attachments.length > 0 && (
        <ul className="flex flex-col divide-y divide-line rounded-md border border-line">
          {attachments.map((f, i) => (
            <li key={i} className="group flex items-center gap-2.5 px-2.5 py-2">
              {isImg(f) ? (
                <img
                  src={f instanceof File ? URL.createObjectURL(f) : f.url}
                  alt={f.filename || f.name}
                  className="h-8 w-8 shrink-0 rounded border border-line object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-line bg-paper text-ink-3">
                  <FiFile size={14} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <FileName name={f.filename || f.name} className="text-[13px] text-ink" wrapOnPhone />
                <p className="font-mono text-[11px] text-ink-3">{formatBytes(f.size)}</p>
              </div>
              <div className="-my-1.5 -mr-2 flex items-center gap-0.5 transition-opacity md:m-0 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
                {f.url && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadFile(f);
                    }}
                    aria-label={`Download ${f.filename || f.name}`}
                    className="flex h-11 w-11 items-center justify-center rounded text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink md:h-7 md:w-7"
                  >
                    <FiDownload size={13} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(attachments.filter((_, j) => j !== i));
                  }}
                  aria-label={`Remove ${f.filename || f.name}`}
                  className="flex h-11 w-11 items-center justify-center rounded text-ink-3 transition-colors hover:bg-bad-tint hover:text-bad md:h-7 md:w-7"
                >
                  <FiX size={13} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AttachmentZone;
