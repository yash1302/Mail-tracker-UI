import { useEffect, useState } from "react";
import { FiAlertCircle, FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import Modal from "../common/Modal.jsx";
import { previewPersonalizationApi } from "../../utils/api.utils.js";

const PAGE_SIZE = 20;

const PreviewModal = ({ payload, total, onClose }) => {
  const [index, setIndex] = useState(0);
  const [pages, setPages] = useState({});
  const [error, setError] = useState(null);

  const pageOffset = Math.floor(index / PAGE_SIZE) * PAGE_SIZE;
  const page = pages[pageOffset];
  const item = page?.items?.[index - pageOffset];

  useEffect(() => {
    if (pages[pageOffset]) return;
    const load = async () => {
      setError(null);
      try {
        const result = await previewPersonalizationApi({
          ...payload,
          offset: pageOffset,
          limit: PAGE_SIZE,
        });
        setPages((prev) => ({ ...prev, [pageOffset]: result.data }));
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [pageOffset, pages, payload]);

  const count = page?.total ?? total;

  const renderBody = () => {
    if (error) return <p className="text-[13px] text-red-500">{error}</p>;
    if (!item)
      return (
        <div className="flex flex-col gap-[10px] animate-pulse">
          <div className="h-[14px] w-2/3 bg-slate-100 rounded" />
          <div className="h-[12px] w-full bg-slate-100 rounded" />
          <div className="h-[12px] w-5/6 bg-slate-100 rounded" />
          <div className="h-[12px] w-1/2 bg-slate-100 rounded" />
        </div>
      );
    return (
      <>
        {item.missing?.length > 0 && (
          <div className="flex items-center gap-[6px] text-[12px] text-red-600 bg-red-50 border border-red-200 rounded-[8px] px-[10px] py-[7px] mb-[12px]">
            <FiAlertCircle size={13} />
            Missing: {item.missing.map((k) => `{{${k}}}`).join(", ")}
          </div>
        )}
        <p className="text-[10.5px] font-bold text-slate-400 uppercase tracking-[0.05em] mb-[4px]">
          Subject
        </p>
        <p className="text-[14px] font-semibold text-slate-900 mb-[14px]">
          {item.subject || <span className="text-slate-300 font-normal">(no subject)</span>}
        </p>
        <p className="text-[10.5px] font-bold text-slate-400 uppercase tracking-[0.05em] mb-[4px]">
          Message
        </p>
        <div
          className="text-[13px] text-slate-700 leading-[1.6] [&_p]:mb-[10px] [&_a]:text-indigo-500 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: item.html }}
        />
      </>
    );
  };

  return (
    <Modal onClose={onClose} width="620px">
      <div className="flex items-center justify-between px-[22px] py-[16px] border-b border-slate-100">
        <div className="min-w-0">
          <h2 className="text-[15px] font-bold text-slate-900">Preview as recipient</h2>
          <p className="text-[12px] text-slate-400 truncate">{item?.email || payload.to[index]}</p>
        </div>
        <div className="flex items-center gap-[6px]">
          <button
            onClick={() => setIndex(index - 1)}
            disabled={index === 0}
            aria-label="Previous recipient"
            className="p-[6px] rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer disabled:opacity-40"
          >
            <FiChevronLeft size={14} />
          </button>
          <span className="text-[12px] text-slate-500 tabular-nums min-w-[64px] text-center">
            {index + 1} of {count}
          </span>
          <button
            onClick={() => setIndex(index + 1)}
            disabled={index >= count - 1}
            aria-label="Next recipient"
            className="p-[6px] rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer disabled:opacity-40"
          >
            <FiChevronRight size={14} />
          </button>
          <button
            onClick={onClose}
            aria-label="Close preview"
            className="ml-[6px] p-[4px] rounded-md text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <FiX size={16} />
          </button>
        </div>
      </div>
      <div className="px-[22px] py-[18px] max-h-[60vh] overflow-y-auto">{renderBody()}</div>
    </Modal>
  );
};

export default PreviewModal;
