import { useState } from "react";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiChevronDown,
  FiChevronUp,
  FiEye,
  FiInfo,
  FiPlus,
  FiRefreshCw,
  FiUsers,
} from "react-icons/fi";
import { toast } from "react-toastify";
import RecipientTable from "./RecipientTable.jsx";
import SheetUpload, { SheetSummary } from "./SheetUpload.jsx";
import PreviewModal from "./PreviewModal.jsx";
import ConfirmDialog from "../common/ConfirmDialog.jsx";
import {
  MAX_RECIPIENTS,
  cleanValues,
  describeMissing,
  matchKey,
  toCamelKey,
} from "../../utils/personalization.js";

const OPTION_LABELS = [
  ["useContacts", "Use saved contact details", null],
  ["saveContacts", "Save details for next time", null],
  [
    "guessFromEmail",
    "Guess names from email addresses",
    "Guesses can be wrong (e.g. priya.sharma@acme.com → Priya / Sharma / Acme). Addresses like hr@… and gmail.com are ignored.",
  ],
];

const PersonalizationPanel = ({
  personalization: p,
  targets,
  subject,
  body,
  hasCcOrBcc,
  disabled,
  demoMode,
  onAddTargets,
  onRemoveTarget,
}) => {
  const [newColumn, setNewColumn] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [sheetSummary, setSheetSummary] = useState(null);
  const [pendingImport, setPendingImport] = useState(null);
  const [previewPayload, setPreviewPayload] = useState(null);

  const removableColumns = p.columns.filter(
    (k) => !p.templateKeys.map(matchKey).includes(matchKey(k)),
  );

  const addColumn = () => {
    const key = toCamelKey(newColumn);
    if (!key) return;
    p.addColumn(key);
    setNewColumn("");
  };

  const applyImport = ({ data, newEmails }, overwrite) => {
    const sheetKeys = data.columns
      .map((c) => c.key)
      .filter((k) => matchKey(k) !== "email");
    p.importRows(data.recipients, sheetKeys, overwrite);
    onAddTargets(newEmails);
    setSheetSummary({ imported: data.recipients.length, rowErrors: data.rowErrors || [] });
    setPendingImport(null);
  };

  const handleParsed = (data) => {
    const newEmails = data.recipients
      .map((r) => r.email)
      .filter((e) => !targets.includes(e));
    if (targets.length + newEmails.length > MAX_RECIPIENTS) {
      toast.warning(`You can personalize up to ${MAX_RECIPIENTS} recipients per send.`);
      return;
    }
    const overlapping = data.recipients.filter(
      (r) =>
        targets.includes(r.email) &&
        Object.keys(cleanValues(p.values[r.email])).length > 0,
    );
    const pending = { data, newEmails };
    if (overlapping.length) {
      setPendingImport({ ...pending, overlapping: overlapping.length });
      return;
    }
    applyImport(pending, true);
  };

  const openPreview = () => {
    if (demoMode) {
      toast.info("Demo mode: preview is not available.");
      return;
    }
    setPreviewPayload(p.buildPayload());
  };

  const v = p.validation;
  const warnings = [
    ...(v?.invalidPlaceholders || []).map((ph) => `Invalid placeholder ${ph}`),
    ...(v?.invalidEmails || []).map((e) => `Invalid email ${e.email || e}`),
    ...describeMissing(v?.missing),
  ];

  return (
    <div className="flex flex-col gap-[10px] border border-indigo-100 bg-indigo-50/30 rounded-[12px] p-[12px]">
      <div className="flex items-center justify-between gap-[10px]">
        <label className="flex items-center gap-[8px] text-[12.5px] font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={p.active}
            disabled={p.usesPlaceholders || disabled}
            onChange={(e) => p.setEnabled(e.target.checked)}
            className="accent-indigo-500"
          />
          <FiUsers size={13} className="text-indigo-500" />
          Personalize per recipient
        </label>
        {p.usesPlaceholders && (
          <span className="text-[11px] text-slate-400">On because the email uses {"{{ }}"}</span>
        )}
      </div>

      {p.active && (
        <>
          {p.validating && (
            <p className="flex items-center gap-[5px] text-[11.5px] text-slate-400">
              <FiRefreshCw size={11} className="animate-spin" /> Checking values…
            </p>
          )}

          {warnings.length > 0 && (
            <div className="flex items-start gap-[7px] text-[12px] text-red-600 bg-red-50 border border-red-200 rounded-[9px] px-[11px] py-[8px]">
              <FiAlertCircle size={13} className="mt-[2px] shrink-0" />
              <ul className="flex flex-col gap-[2px]">
                {warnings.slice(0, 5).map((w) => (
                  <li key={w}>{w}</li>
                ))}
                {warnings.length > 5 && <li>and {warnings.length - 5} more</li>}
              </ul>
            </div>
          )}

          {v?.canSend && targets.length > 0 && (
            <p className="text-[11.5px] text-emerald-600">
              All {v.total} recipients have the values this email needs.
            </p>
          )}

          {hasCcOrBcc && (
            <p className="flex items-center gap-[6px] text-[11.5px] text-amber-700 bg-amber-50 border border-amber-200 rounded-[8px] px-[10px] py-[6px]">
              <FiAlertTriangle size={12} />
              CC/BCC recipients receive each personalized copy.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-[8px]">
            <SheetUpload subject={subject} body={body} disabled={disabled} onParsed={handleParsed} />

            <div className="flex items-center gap-[4px]">
              <input
                value={newColumn}
                onChange={(e) => setNewColumn(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addColumn();
                  }
                }}
                disabled={disabled}
                placeholder="New column, e.g. role"
                className="w-[160px] rounded-[8px] border border-slate-200 bg-white px-[8px] py-[5px] text-[12px] outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={addColumn}
                disabled={disabled || !newColumn.trim()}
                className="flex items-center gap-[4px] px-[9px] py-[5px] rounded-[8px] text-[12px] font-semibold text-indigo-500 hover:bg-indigo-50 cursor-pointer disabled:opacity-50"
              >
                <FiPlus size={12} /> Add column
              </button>
            </div>

            <button
              type="button"
              onClick={openPreview}
              disabled={!targets.length || !p.usesPlaceholders}
              className="ml-auto flex items-center gap-[5px] px-[10px] py-[5px] rounded-[8px] text-[12px] font-semibold bg-indigo-500 text-white hover:bg-indigo-600 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <FiEye size={12} /> Preview as…
            </button>
          </div>

          {sheetSummary && <SheetSummary summary={sheetSummary} />}

          <RecipientTable
            targets={targets}
            columns={p.columns}
            removableColumns={removableColumns}
            values={p.values}
            contactValues={p.contactValues}
            useContacts={p.options.useContacts}
            missingByEmail={p.missingByEmail}
            onCellChange={p.setCell}
            onRemoveColumn={p.removeColumn}
            onAddRecipient={(email) => onAddTargets([email])}
            onRemoveRecipient={onRemoveTarget}
            disabled={disabled}
          />

          <div className="flex items-center justify-between gap-[10px]">
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              className="flex items-center gap-[4px] text-[12px] font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              Advanced
              {showAdvanced ? <FiChevronUp size={11} /> : <FiChevronDown size={11} />}
            </button>
            <p className="flex items-center gap-[4px] text-[11px] text-slate-400">
              <FiInfo size={11} /> The recipient table isn't saved with drafts.
            </p>
          </div>

          {showAdvanced && (
            <div className="flex flex-col gap-[6px] pl-[4px]">
              {OPTION_LABELS.map(([key, label, hint]) => (
                <label key={key} className="flex items-start gap-[8px] text-[12.5px] text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={p.options[key]}
                    disabled={disabled}
                    onChange={(e) => p.setOptions((o) => ({ ...o, [key]: e.target.checked }))}
                    className="accent-indigo-500 mt-[3px]"
                  />
                  <span>
                    {label}
                    {hint && p.options[key] && (
                      <span className="block text-[11px] text-amber-600">{hint}</span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          )}
        </>
      )}

      {pendingImport && (
        <ConfirmDialog
          title="Overwrite existing values?"
          message={`${pendingImport.overlapping} recipient${
            pendingImport.overlapping === 1 ? " is" : "s are"
          } already in the table with values. Use the sheet's values for them, or keep what's there?`}
          confirmLabel="Use sheet values"
          cancelLabel="Keep existing"
          onConfirm={() => applyImport(pendingImport, true)}
          onClose={() => applyImport(pendingImport, false)}
        />
      )}

      {previewPayload && (
        <PreviewModal
          payload={previewPayload}
          total={targets.length}
          onClose={() => setPreviewPayload(null)}
        />
      )}
    </div>
  );
};

export default PersonalizationPanel;
