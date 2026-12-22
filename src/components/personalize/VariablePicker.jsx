import { useEffect, useRef, useState } from "react";
import { FiChevronDown, FiCode, FiHelpCircle } from "react-icons/fi";
import { BUILT_IN_VARIABLES, matchKey } from "../../utils/personalization.js";

const SYNTAX_HELP = [
  ["{{firstName}}", "The recipient's value"],
  ['{{firstName | "there"}}', "Fallback if the value is missing"],
  ["\\{{literal}}", "Writes {{literal}} as plain text"],
];

const VariablePicker = ({ extraKeys = [], onInsert, disabled = false, compact = false }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const builtInMatches = BUILT_IN_VARIABLES.map((v) => matchKey(v.key));
  const customKeys = [...new Set(extraKeys)].filter(
    (k) => !builtInMatches.includes(matchKey(k)),
  );

  const pick = (key) => {
    onInsert(key);
    setOpen(false);
  };

  const itemClass =
    "w-full text-left px-[10px] py-[6px] rounded-md text-[12px] hover:bg-indigo-50 flex items-center justify-between gap-[10px] cursor-pointer";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={disabled}
        className={`flex items-center gap-[5px] rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          compact ? "px-[7px] py-[4px] text-[11px]" : "px-2 py-1 text-[12px]"
        }`}
      >
        <FiCode size={12} />
        {!compact && "Insert variable"}
        <FiChevronDown size={11} />
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-[6px] w-[250px] bg-white border border-slate-200 rounded-[10px] shadow-lg p-[6px] max-h-[340px] overflow-y-auto">
          <p className="px-[10px] pt-[4px] pb-[2px] text-[10px] font-bold text-slate-400 uppercase tracking-[0.05em]">
            Built-in
          </p>
          {BUILT_IN_VARIABLES.map((v) => (
            <button key={v.key} type="button" onClick={() => pick(v.key)} className={itemClass}>
              <span className="text-slate-700">{v.label}</span>
              <code className="text-[10.5px] text-indigo-500">{`{{${v.key}}}`}</code>
            </button>
          ))}

          {customKeys.length > 0 && (
            <>
              <p className="px-[10px] pt-[8px] pb-[2px] text-[10px] font-bold text-slate-400 uppercase tracking-[0.05em]">
                Custom
              </p>
              {customKeys.map((key) => (
                <button key={key} type="button" onClick={() => pick(key)} className={itemClass}>
                  <code className="text-[11px] text-indigo-500">{`{{${key}}}`}</code>
                </button>
              ))}
            </>
          )}

          <div className="mt-[6px] border-t border-slate-100 px-[10px] pt-[8px] pb-[4px]">
            <p className="flex items-center gap-[4px] text-[10px] font-bold text-slate-400 uppercase tracking-[0.05em] mb-[4px]">
              <FiHelpCircle size={10} /> Syntax
            </p>
            {SYNTAX_HELP.map(([code, meaning]) => (
              <p key={code} className="text-[11px] text-slate-500 leading-[1.6]">
                <code className="text-indigo-500">{code}</code> {meaning}
              </p>
            ))}
            <p className="text-[11px] text-slate-400 leading-[1.5] mt-[2px]">
              Case and separators don't matter: {"{{first_name}}"} = {"{{firstName}}"}.
              Works in subject and body.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default VariablePicker;
