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
          className="inline-flex h-11 max-w-full md:h-8 items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-[12.5px] text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
        >
          {isImg(f) ? (
            <FiImage size={13} className="text-ink-3" />
          ) : (
            <FiFile size={13} className="text-ink-3" />
          )}
          <FileName name={f.filename || f.name} className="max-w-44" />
          <span className="font-mono text-[11px] text-ink-3">{formatBytes(f.size)}</span>
        </button>
      ))}
    </div>
  );
};

export default AttachmentList;
