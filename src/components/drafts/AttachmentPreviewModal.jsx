import { FiDownload, FiFile, FiX } from "react-icons/fi";
import Button from "../common/Button.jsx";
import EmptyState from "../common/EmptyState.jsx";

const AttachmentPreviewModal = ({ file, onClose }) => {
  if (!file) return null;
  const name = file.filename || file.name;
  const type = file.type || "";

  const download = () => {
    const link = document.createElement("a");
    link.href = file.url;
    link.download = name;
    link.click();
  };

  const renderPreview = () => {
    if (type.startsWith("image/")) {
      return (
        <div className="flex h-full items-center justify-center bg-paper p-4">
          <img src={file.url} alt={name} className="max-h-full max-w-full object-contain" />
        </div>
      );
    }

    if (type === "application/pdf" || name.toLowerCase().endsWith(".pdf")) {
      return <iframe src={file.url} title={name} className="h-full w-full border-0" />;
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

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 md:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={name}
        onClick={(e) => e.stopPropagation()}
        className="animate-rise flex h-dvh w-full flex-col overflow-hidden border-line bg-surface md:h-[90vh] md:w-[90vw] md:rounded-lg md:border"
      >
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
          <h3 className="truncate font-mono text-[13px] text-ink">{name}</h3>
          <div className="flex items-center gap-1">
            {file.url && (
              <Button
                size="sm"
                variant="ghost"
                icon={FiDownload}
                onClick={download}
                className="max-md:h-11"
              >
                Download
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
    </div>
  );
};

export default AttachmentPreviewModal;
