import { FiFile, FiImage } from "react-icons/fi";
import { formatBytes, isImg } from "../../utils/fileUtils.js";

const AttachmentList = ({ attachment, onPreview }) => {
  if (!attachment?.length) return <p className="text-[13px] text-ink-3">No attachments</p>;

  return (
    <div className="flex flex-wrap gap-2">
      {attachment.map((f, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onPreview(f)}
          className="inline-flex h-8 items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-[12.5px] text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
        >
          {isImg(f) ? (
            <FiImage size={13} className="text-ink-3" />
          ) : (
            <FiFile size={13} className="text-ink-3" />
          )}
          <span className="max-w-36 truncate">{f.filename || f.name}</span>
          <span className="font-mono text-[11px] text-ink-3">{formatBytes(f.size)}</span>
        </button>
      ))}
    </div>
  );
};

export default AttachmentList;
