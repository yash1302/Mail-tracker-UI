import { FiFile, FiImage } from "react-icons/fi";
import { formatBytes, isImg } from "../../utils/fileUtils.js";
import FileName from "../common/FileName.jsx";

const AttachmentList = ({ attachment, onPreview }) => {
  if (!attachment?.length) return <p className="text-[13px] text-ink-3">No attachments</p>;

  return (
    <div className="flex flex-wrap gap-2">
      {attachment.map((f, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onPreview(f)}
          className="inline-flex min-h-11 w-full max-w-full items-center gap-2 rounded-md border border-line bg-surface px-2.5 py-2 text-[12.5px] md:h-8 md:min-h-0 md:w-auto md:py-0 text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
        >
          {isImg(f) ? (
            <FiImage size={13} className="shrink-0 text-ink-3" />
          ) : (
            <FiFile size={13} className="shrink-0 text-ink-3" />
          )}
          <FileName name={f.filename || f.name} className="max-md:flex-1 md:max-w-44" wrapOnPhone />
          <span className="shrink-0 font-mono text-[11px] text-ink-3">{formatBytes(f.size)}</span>
        </button>
      ))}
    </div>
  );
};

export default AttachmentList;
