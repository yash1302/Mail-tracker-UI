import { useRef, useState } from "react";
import { FiChevronDown, FiChevronUp, FiUpload } from "react-icons/fi";
import useSheetParser from "../../hooks/useSheetParser.js";
import Button from "../common/Button.jsx";
import { Select } from "../common/Field.jsx";

export const SheetSummary = ({ summary }) => {
  const [open, setOpen] = useState(false);
  const invalid = summary.rowErrors.filter((e) => !e.missing);
  const missing = summary.rowErrors.filter((e) => e.missing);
  const missingKeys = [...new Set(missing.flatMap((e) => e.missing))];

  return (
    <div className="rounded-md border border-line bg-paper px-3 py-2 text-[12.5px]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-ink-2">
          <span className="font-medium text-ink">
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
            className="flex shrink-0 items-center gap-1 font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline max-md:-my-3 max-md:py-3"
          >
            {open ? "Hide" : "Show"} row issues
            {open ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />}
          </button>
        )}
      </div>
      {open && (
        <ul className="mt-2 flex flex-col gap-0.5 md:max-h-36 md:overflow-y-auto">
          {summary.rowErrors.map((e, i) => (
            <li key={i} className="text-[12px] text-ink-3">
              Row {e.row}
              {e.email && <span className="font-mono text-ink-2"> · {e.email}</span>}:{" "}
              <span className={e.missing ? "text-warn" : "text-bad"}>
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

const SheetUpload = ({ subject, body, disabled, onParsed, className = "" }) => {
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
      <Button
        size="sm"
        icon={FiUpload}
        onClick={() => fileRef.current?.click()}
        loading={parsing}
        disabled={disabled}
        className={className}
      >
        Upload sheet (CSV)
      </Button>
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
        <div className="animate-rise flex basis-full flex-wrap items-center gap-2 rounded-md border border-warn/25 bg-warn-tint px-3 py-2 text-[12.5px]">
          <span className="text-warn">Which column has the email addresses?</span>
          <Select
            aria-label="Email column"
            value={columnChoice.selected}
            onChange={(e) => setColumnChoice({ ...columnChoice, selected: e.target.value })}
            className="w-44 max-md:min-w-0 max-md:flex-1"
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
          </Select>
          <Button
            size="sm"
            variant="primary"
            onClick={retryWithColumn}
            disabled={!columnChoice.selected || parsing}
          >
            Upload again
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setColumnChoice(null)}>
            Cancel
          </Button>
        </div>
      )}
    </>
  );
};

export default SheetUpload;
