import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { FiDownload, FiFile, FiX } from "react-icons/fi";
import Button from "../common/Button.jsx";
import EmptyState from "../common/EmptyState.jsx";
import FileName from "../common/FileName.jsx";

// Takes a stored attachment ({ filename|name, url, mimeType }) or a local File
// the user just picked (previewed through an object URL).
const AttachmentPreviewModal = ({ file, onClose }) => {
  const isLocal = file instanceof File;
  const localUrl = useMemo(() => (isLocal ? URL.createObjectURL(file) : null), [file, isLocal]);
  useEffect(() => () => localUrl && URL.revokeObjectURL(localUrl), [localUrl]);

  // Escape closes only the preview, not a Modal underneath (Modal listens on
  // window in the bubble phase; this runs first, in the capture phase).
  useEffect(() => {
    if (!file) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [file, onClose]);

  if (!file) return null;
  const name = file.filename || file.name || "";
  const url = localUrl || file.url;
  // Stored attachments carry mimeType; compose marks them type "stored".
  const type = file.mimeType || (file.type !== "stored" && file.type) || "";

  const download = () => {
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
  };

  const renderPreview = () => {
    if (type.startsWith("image/")) {
      return (
        <div className="flex h-full items-center justify-center bg-paper p-4">
          <img src={url} alt={name} className="max-h-full max-w-full object-contain" />
        </div>
      );
    }

    if (url && (type === "application/pdf" || name.toLowerCase().endsWith(".pdf"))) {
      return <iframe src={url} title={name} className="h-full w-full border-0" />;
    }

    return (
      <div className="flex h-full items-center justify-center bg-paper">
        <EmptyState
          icon={FiFile}
          title="No preview for this file"
          description="Download it to open it on your computer."
          action={
            <Button variant="primary" icon={FiDownload} onClick={download}>
              Download
            </Button>
          }
        />
      </div>
    );
  };

  // Portalled to <body>: it opens from inside DraftModal, whose animate-rise
  // transform would otherwise make `fixed` size to the draft dialog, not the screen.
  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 md:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={name}
        onClick={(e) => e.stopPropagation()}
        className="animate-rise flex h-dvh w-full flex-col overflow-hidden border-line bg-surface max-md:pad-safe md:h-[90vh] md:w-[90vw] md:rounded-lg md:border"
      >
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
          {/* Phones cut the name in the middle so the extension stays visible. */}
          <h3 className="min-w-0 font-mono text-[13px] text-ink max-md:flex-1 md:truncate">
            <span className="block md:hidden">
              <FileName name={name} />
            </span>
            <span className="max-md:hidden">{name}</span>
          </h3>
          <div className="flex shrink-0 items-center gap-1">
            {url && (
              <Button
                size="sm"
                variant="ghost"
                icon={FiDownload}
                onClick={download}
                aria-label="Download"
                className="max-md:h-11 max-md:w-11 max-md:justify-center max-md:px-0"
              >
                {/* Phones: icon only (a download arrow is unambiguous), so the
                    file name gets the room. */}
                <span className="max-md:sr-only">Download</span>
              </Button>
            )}
            <button
              onClick={onClose}
              aria-label="Close preview"
              className="-mr-2 flex h-11 w-11 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink md:mr-0 md:h-8 md:w-8"
            >
              <FiX size={16} />
            </button>
          </div>
        </header>
        <div className="min-h-0 flex-1">{renderPreview()}</div>
      </div>
    </div>,
    document.body
  );
};

export default AttachmentPreviewModal;
