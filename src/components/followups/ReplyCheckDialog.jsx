import { FiExternalLink, FiRefreshCw } from "react-icons/fi";
import Modal from "../common/Modal.jsx";

const ReplyCheckDialog = ({
  gmailUrl,
  marking = false,
  onReplied,
  onSend,
  onClose,
}) => (
  <Modal onClose={() => !marking && onClose()} width="480px">
    <div className="px-[22px] py-[20px]">
      <h3 className="text-[15px] font-bold text-slate-900 mb-[6px]">
        Has this person already replied?
      </h3>
      <p className="text-[13px] text-slate-500">
        MailTracker only knows about replies you opened with the add-on or
        marked yourself.
      </p>
    </div>
    <div className="flex flex-wrap justify-end gap-[8px] px-[22px] py-[14px] border-t border-slate-100 bg-slate-50">
      {gmailUrl && (
        <a
          href={gmailUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-[6px] mr-auto px-[12px] py-[8px] text-[13px] font-medium rounded-[10px] text-indigo-600 hover:bg-indigo-50"
        >
          <FiExternalLink size={13} />
          Open in Gmail
        </a>
      )}
      <button
        onClick={onReplied}
        disabled={marking}
        className="flex items-center gap-[6px] px-[14px] py-[8px] text-[13px] font-medium border border-slate-200 rounded-[10px] text-slate-600 hover:bg-white cursor-pointer disabled:opacity-50"
      >
        {marking && <FiRefreshCw size={13} className="animate-spin" />}
        They replied
      </button>
      <button
        onClick={onSend}
        disabled={marking}
        className="px-[14px] py-[8px] text-[13px] font-semibold rounded-[10px] text-white bg-indigo-500 hover:bg-indigo-600 cursor-pointer disabled:opacity-60"
      >
        No reply, send follow-up
      </button>
    </div>
  </Modal>
);

export default ReplyCheckDialog;
