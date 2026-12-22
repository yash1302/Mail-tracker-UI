import { useRef, useState } from "react";
import { FiChevronDown, FiChevronUp, FiRefreshCw, FiUpload } from "react-icons/fi";
import useSheetParser from "../../hooks/useSheetParser.js";

export const SheetSummary = ({ summary }) => {
  const [open, setOpen] = useState(false);
  const invalid = summary.rowErrors.filter((e) => !e.missing);
  const missing = summary.rowErrors.filter((e) => e.missing);
  const missingKeys = [...new Set(missing.flatMap((e) => e.missing))];

  return (
    <div className="text-[12px] bg-slate-50 border border-slate-200 rounded-[9px] px-[12px] py-[8px]">
      <div className="flex items-center justify-between gap-[10px]">
        <p className="text-slate-600">
          <span className="font-semibold text-slate-800">
            {summary.imported} recipient{summary.imported === 1 ? "" : "s"} imported
          </span>
          {invalid.length > 0 && `, ${invalid.length} row${invalid.length === 1 ? "" : "s"} skipped`}
          {missing.length > 0 &&
            `, ${missing.length} missing ${missingKeys.map((k) => `{{${k}}}`).join(", ")}`}
        </p>
        {summary.rowErrors.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-[3px] text-indigo-500 font-semibold cursor-pointer shrink-0"
          >
            {open ? "Hide" : "Show"} row issues
            {open ? <FiChevronUp size={11} /> : <FiChevronDown size={11} />}
          </button>
        )}
      </div>
      {open && (
        <ul className="mt-[6px] max-h-[140px] overflow-y-auto flex flex-col gap-[2px]">
          {summary.rowErrors.map((e, i) => (
            <li key={i} className="text-[11.5px] text-slate-500">
              Row {e.row}
              {e.email && <span className="text-slate-700"> · {e.email}</span>}:{" "}
              <span className={e.missing ? "text-amber-600" : "text-red-500"}>
                {e.error}
                {e.missing && ` (${e.missing.join(", ")})`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const SheetUpload = ({ subject, body, disabled, onParsed }) => {
  const fileRef = useRef(null);
  const { parsing, columnChoice, setColumnChoice, parse } = useSheetParser();

  const handleFile = async (file) => {
    if (!file) return;
    const data = await parse({ file, subject, body });
    if (data) onParsed(data);
  };

  const retryWithColumn = async () => {
    const data = await parse({
      file: columnChoice.file,
      emailColumn: columnChoice.selected,
      subject,
      body,
    });
    if (data) onParsed(data);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={disabled || parsing}
        className="flex items-center gap-[5px] px-[10px] py-[5px] rounded-[8px] text-[12px] font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
      >
        {parsing ? <FiRefreshCw size={12} className="animate-spin" /> : <FiUpload size={12} />}
        Upload sheet (CSV)
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".csv,text/csv"
        hidden
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {columnChoice && (
        <div className="basis-full flex flex-wrap items-center gap-[8px] text-[12px] bg-amber-50 border border-amber-200 rounded-[9px] px-[12px] py-[8px]">
          <span className="text-amber-700">Which column has the email addresses?</span>
          <select
            value={columnChoice.selected}
            onChange={(e) => setColumnChoice({ ...columnChoice, selected: e.target.value })}
            className="border border-amber-200 rounded-[7px] px-[6px] py-[4px] bg-white text-slate-700"
          >
            <option value="">Select column</option>
            {columnChoice.columns.map((c) => {
              const header = c.header ?? c;
              return (
                <option key={header} value={header}>
                  {header}
                </option>
              );
            })}
          </select>
          <button
            type="button"
            onClick={retryWithColumn}
            disabled={!columnChoice.selected || parsing}
            className="px-[10px] py-[4px] rounded-[7px] font-semibold bg-indigo-500 text-white cursor-pointer disabled:opacity-50"
          >
            Upload again
          </button>
          <button
            type="button"
            onClick={() => setColumnChoice(null)}
            className="text-slate-500 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}
    </>
  );
};

export default SheetUpload;
