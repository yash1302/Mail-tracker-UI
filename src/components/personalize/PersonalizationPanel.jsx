import { useState } from "react";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiChevronDown,
  FiChevronUp,
  FiEye,
  FiInfo,
  FiPlus,
  FiLoader,
  FiCheck,
  FiUsers,
} from "react-icons/fi";
import { toast } from "react-toastify";
import RecipientTable from "./RecipientTable.jsx";
import SheetUpload, { SheetSummary } from "./SheetUpload.jsx";
import PreviewModal from "./PreviewModal.jsx";
import ConfirmDialog from "../common/ConfirmDialog.jsx";
import Button from "../common/Button.jsx";
import { Input } from "../common/Field.jsx";
import {
  MAX_RECIPIENTS,
  cleanValues,
  describeMissing,
  matchKey,
  toCamelKey,
} from "../../utils/personalization.js";
import { useDevDataState } from "../../dev/useDevDataState.js";

const PHONE = "(max-width: 767.98px)";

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
  // Phones get a shorter placeholder, so it isn't cut at 320px with the 16px touch font.
  const [isPhone] = useState(() => window.matchMedia(PHONE).matches);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [sheetSummary, setSheetSummary] = useState(null);
  const [pendingImport, setPendingImport] = useState(null);
  const [previewPayload, setPreviewPayload] = useState(null);
  // Dev-only: a ?data= fixture lets the preview open in demo mode (rendered locally).
  const devData = useDevDataState();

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
    if (demoMode && !devData) {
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

  const checkbox = "mt-0.5 h-3.5 w-3.5 shrink-0 accent-ink";

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-line bg-paper p-3.5">
      <div className="flex items-center justify-between gap-3 max-md:flex-wrap max-md:gap-y-0">
        <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-ink max-md:min-h-11">
          <input
            type="checkbox"
            checked={p.active}
            disabled={p.usesPlaceholders || disabled}
            onChange={(e) => p.setEnabled(e.target.checked)}
            className={checkbox}
          />
          <FiUsers size={13} className="text-ink-3" />
          Personalize per recipient
        </label>
        {p.usesPlaceholders && (
          <span className="text-[12px] text-ink-3 max-md:-mt-2 max-md:basis-full max-md:pl-5.5">
            On because the email uses <code className="whitespace-nowrap font-mono">{"{{ }}"}</code>
          </span>
        )}
      </div>

      {p.active && (
        <>
          {p.validating && (
            <p className="flex items-center gap-1.5 text-[12px] text-ink-3">
              <FiLoader size={12} className="animate-spin" /> Checking values…
            </p>
          )}

          {warnings.length > 0 && (
            <div className="flex items-start gap-2 rounded-md border border-bad/25 bg-bad-tint px-3 py-2 text-[12.5px] text-bad">
              <FiAlertCircle size={13} className="mt-0.5 shrink-0" />
              <ul className="flex flex-col gap-0.5">
                {warnings.slice(0, 5).map((w) => (
                  <li key={w}>{w}</li>
                ))}
                {warnings.length > 5 && <li>and {warnings.length - 5} more</li>}
              </ul>
            </div>
          )}

          {v?.canSend && targets.length > 0 && (
            <p className="flex items-center gap-1.5 text-[12.5px] text-ok">
              <FiCheck size={13} />
              All {v.total} recipients have the values this email needs.
            </p>
          )}

          {hasCcOrBcc && (
            <p className="flex items-center gap-2 rounded-md border border-warn/25 bg-warn-tint px-3 py-2 text-[12.5px] text-warn">
              <FiAlertTriangle size={13} className="shrink-0" />
              CC/BCC recipients receive each personalized copy.
            </p>
          )}

          {/* Below md: the new-column field and its button take the first line,
              Upload sheet and Preview share the second (or stack when they don't fit). */}
          <div className="flex flex-wrap items-center gap-2">
            <SheetUpload
              subject={subject}
              body={body}
              disabled={disabled}
              onParsed={handleParsed}
              className="max-md:h-10 max-md:flex-1 max-md:justify-center"
            />

            <div className="flex items-center gap-1 max-md:order-first max-md:min-w-0 max-md:basis-full">
              <Input
                value={newColumn}
                onChange={(e) => setNewColumn(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addColumn();
                  }
                }}
                disabled={disabled}
                placeholder={isPhone ? "New column" : "New column, e.g. role"}
                aria-label="New column name"
                className="h-7 w-44 text-[12.5px] max-md:h-10 max-md:w-0 max-md:min-w-0 max-md:flex-1"
              />
              <Button
                size="sm"
                variant="ghost"
                icon={FiPlus}
                onClick={addColumn}
                disabled={disabled || !newColumn.trim()}
                aria-label="Add column"
                className="max-md:h-10"
              >
                {/* The field beside it already says "New column" on phones. */}
                <span className="md:hidden">Add</span>
                <span className="max-md:hidden">Add column</span>
              </Button>
            </div>

            <Button
              size="sm"
              icon={FiEye}
              onClick={openPreview}
              disabled={!targets.length || !p.usesPlaceholders}
              className="max-md:h-10 max-md:flex-1 max-md:justify-center md:ml-auto"
            >
              Preview as…
            </Button>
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

          <div className="flex items-center justify-between gap-3 max-md:flex-wrap max-md:gap-y-0">
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              aria-expanded={showAdvanced}
              className="flex items-center gap-1 text-[12.5px] font-medium text-ink-2 hover:text-ink max-md:-my-1.5 max-md:min-h-11"
            >
              Advanced
              {showAdvanced ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />}
            </button>
            <p className="flex items-center gap-1.5 text-[12px] text-ink-3">
              <FiInfo size={12} /> The recipient table isn&apos;t saved with drafts.
            </p>
          </div>

          {showAdvanced && (
            <div className="flex flex-col gap-2">
              {OPTION_LABELS.map(([key, label, hint]) => (
                <label key={key} className="flex cursor-pointer items-start gap-2 text-[13px] text-ink-2">
                  <input
                    type="checkbox"
                    checked={p.options[key]}
                    disabled={disabled}
                    onChange={(e) => p.setOptions((o) => ({ ...o, [key]: e.target.checked }))}
                    className={checkbox}
                  />
                  <span>
                    {label}
                    {hint && p.options[key] && (
                      <span className="mt-0.5 block text-[12px] text-warn">{hint}</span>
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
