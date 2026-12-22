import { FiRefreshCw } from "react-icons/fi";
import Modal from "./Modal.jsx";

const ConfirmDialog = ({
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  loading = false,
  onConfirm,
  onClose,
}) => (
  <Modal onClose={() => !loading && onClose()} width="420px">
    <div className="px-[22px] py-[20px]">
      <h3 className="text-[15px] font-bold text-slate-900 mb-[6px]">{title}</h3>
      <div className="text-[13px] text-slate-500">{message}</div>
    </div>
    <div className="flex justify-end gap-[8px] px-[22px] py-[14px] border-t border-slate-100 bg-slate-50">
      <button
        onClick={onClose}
        disabled={loading}
        className="px-[16px] py-[8px] text-[13px] font-medium border border-slate-200 rounded-[10px] text-slate-600 hover:bg-white cursor-pointer disabled:opacity-50"
      >
        {cancelLabel}
      </button>
      <button
        onClick={onConfirm}
        disabled={loading}
        className={`flex items-center gap-[6px] px-[16px] py-[8px] text-[13px] font-semibold rounded-[10px] text-white cursor-pointer disabled:opacity-60 ${
          danger ? "bg-red-500 hover:bg-red-600" : "bg-indigo-500 hover:bg-indigo-600"
        }`}
      >
        {loading && <FiRefreshCw size={13} className="animate-spin" />}
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
