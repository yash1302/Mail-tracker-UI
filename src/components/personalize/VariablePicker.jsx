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
    "flex w-full items-center justify-between gap-3 rounded px-2.5 py-1.5 text-left text-[12.5px] hover:bg-paper-2";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={disabled}
        aria-expanded={open}
        aria-label={compact ? "Insert variable" : undefined}
        className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-md border ${
          /* Phones: a 44px touch area without changing its look (counted inside the 1px border). */
          compact ? "max-md:before:-inset-y-2.75" : "max-md:before:-inset-y-2.25"
        } before:absolute before:inset-x-0 before:content-[''] md:before:hidden border-line bg-surface font-medium text-ink-2 transition-colors hover:border-line-strong hover:text-ink disabled:opacity-50 ${
          compact ? "h-6 px-1.5 text-[11.5px]" : "h-7 px-2 text-[12px]"
        }`}
      >
        <FiCode size={12} />
        {!compact && "Insert variable"}
        <FiChevronDown size={12} />
      </button>

      {open && (
        <div className="animate-rise absolute right-0 z-30 mt-1.5 max-h-80 w-64 overflow-y-auto rounded-lg border border-line bg-surface p-1.5 shadow-[0_12px_32px_rgb(23_23_26/0.12)]">
          <p className="label-caps px-2.5 pb-1 pt-1">Built-in</p>
          {BUILT_IN_VARIABLES.map((v) => (
            <button key={v.key} type="button" onClick={() => pick(v.key)} className={itemClass}>
              <span className="text-ink">{v.label}</span>
              <code className="font-mono text-[11px] text-ink-3">{`{{${v.key}}}`}</code>
            </button>
          ))}

          {customKeys.length > 0 && (
            <>
              <p className="label-caps px-2.5 pb-1 pt-2.5">Custom</p>
              {customKeys.map((key) => (
                <button key={key} type="button" onClick={() => pick(key)} className={itemClass}>
                  <code className="font-mono text-[11.5px] text-ink">{`{{${key}}}`}</code>
                </button>
              ))}
            </>
          )}

          <div className="mt-1.5 border-t border-line px-2.5 pb-1 pt-2.5">
            <p className="label-caps mb-1.5 flex items-center gap-1">
              <FiHelpCircle size={11} /> Syntax
            </p>
            {SYNTAX_HELP.map(([code, meaning]) => (
              <p key={code} className="text-[12px] leading-relaxed text-ink-2">
                <code className="font-mono text-[11px] text-ink">{code}</code> {meaning}
              </p>
            ))}
            <p className="mt-1 text-[12px] leading-relaxed text-ink-3">
              Case and separators don&apos;t matter: {"{{first_name}}"} = {"{{firstName}}"}.
              Works in subject and body.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default VariablePicker;
