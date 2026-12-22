import Modal from "../common/Modal.jsx";

const MAX_LISTED = 8;

const MissingValuesDialog = ({ missing, total, onFix, onSkip, onBlank }) => {
  const skipCount = missing.length;
  const allMissing = total > 0 && skipCount >= total;

  return (
    <Modal onClose={onFix} width="460px">
      <div className="px-[22px] py-[20px]">
        <h3 className="text-[15px] font-bold text-slate-900 mb-[6px]">
          {skipCount} recipient{skipCount === 1 ? " is" : "s are"} missing values
        </h3>
        <p className="text-[13px] text-slate-500 mb-[12px]">
          Nothing has been sent. Fill in the missing values, or choose how to handle these
          recipients.
        </p>
        <ul className="flex flex-col gap-[4px] max-h-[180px] overflow-y-auto">
          {missing.slice(0, MAX_LISTED).map((m) => (
            <li key={m.email} className="text-[12.5px] text-slate-600">
              <span className="font-medium text-slate-800">{m.email}</span>:{" "}
              <span className="text-red-500">
                {m.missing.map((k) => `{{${k}}}`).join(", ")}
              </span>
            </li>
          ))}
          {skipCount > MAX_LISTED && (
            <li className="text-[12px] text-slate-400">and {skipCount - MAX_LISTED} more</li>
          )}
        </ul>
      </div>
      <div className="flex flex-wrap justify-end gap-[8px] px-[22px] py-[14px] border-t border-slate-100 bg-slate-50">
        <button
          onClick={onFix}
          className="px-[14px] py-[8px] text-[13px] font-semibold rounded-[10px] bg-indigo-500 text-white hover:bg-indigo-600 cursor-pointer"
        >
          Fix values
        </button>
        <button
          onClick={onSkip}
          disabled={allMissing}
          title={allMissing ? "Every recipient is missing values" : undefined}
          className="px-[14px] py-[8px] text-[13px] font-medium border border-slate-200 rounded-[10px] text-slate-600 hover:bg-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Skip {skipCount === 1 ? "this recipient" : `those ${skipCount}`}
        </button>
        <button
          onClick={onBlank}
          className="px-[14px] py-[8px] text-[13px] font-medium border border-slate-200 rounded-[10px] text-slate-600 hover:bg-white cursor-pointer"
        >
          Send with blanks
        </button>
      </div>
    </Modal>
  );
};

export default MissingValuesDialog;
