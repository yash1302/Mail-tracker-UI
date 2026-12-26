import { useState } from "react";
import { FiChevronLeft, FiChevronRight, FiPlus, FiTrash2, FiX } from "react-icons/fi";
import isEmail from "validator/lib/isEmail";
import { toast } from "react-toastify";
import { matchKey } from "../../utils/personalization.js";
import Button from "../common/Button.jsx";
import { Input } from "../common/Field.jsx";

const PAGE_SIZE = 25;

const RecipientTable = ({
  targets,
  columns,
  removableColumns,
  values,
  contactValues,
  useContacts,
  missingByEmail,
  onCellChange,
  onRemoveColumn,
  onAddRecipient,
  onRemoveRecipient,
  disabled,
}) => {
  const [page, setPage] = useState(0);
  const [newEmail, setNewEmail] = useState("");

  const pageCount = Math.max(1, Math.ceil(targets.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const rows = targets.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  const addRecipient = () => {
    const email = newEmail.trim();
    if (!isEmail(email)) {
      toast.warning("Enter a valid email address.");
      return;
    }
    if (targets.includes(email)) {
      toast.warning(`${email} is already in the list.`);
      return;
    }
    onAddRecipient(email);
    setNewEmail("");
  };

  const cellInput =
    "h-8 w-full rounded border px-2 text-[12.5px] outline-none transition-colors focus:border-ink";

  return (
    <div className="overflow-hidden rounded-md border border-line">
      <div className="max-h-90 overflow-auto">
        <table className="w-full border-collapse text-[12.5px]">
          <thead className="sticky top-0 z-10 bg-paper">
            <tr className="border-b border-line">
              <th className="label-caps min-w-52 px-3 py-2 text-left font-medium">Email</th>
              {columns.map((key) => (
                <th key={key} className="min-w-36 whitespace-nowrap px-3 py-2 text-left font-medium">
                  <span className="inline-flex items-center gap-1">
                    <code className="font-mono text-[11.5px] text-ink-2">{`{{${key}}}`}</code>
                    {removableColumns.includes(key) && (
                      <button
                        type="button"
                        onClick={() => onRemoveColumn(key)}
                        aria-label={`Remove column ${key}`}
                        className="flex h-5 w-5 items-center justify-center rounded text-ink-3 hover:bg-bad-tint hover:text-bad"
                      >
                        <FiX size={11} />
                      </button>
                    )}
                  </span>
                </th>
              ))}
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 2} className="px-3 py-6 text-center text-[12.5px] text-ink-3">
                  No recipients yet. Add emails in To, below, or upload a CSV sheet.
                </td>
              </tr>
            )}
            {rows.map((email) => {
              const missing = missingByEmail[email] || [];
              return (
                <tr key={email} className="border-b border-line last:border-b-0">
                  <td className="max-w-60 truncate px-3 py-1.5 font-mono text-[12px] text-ink">
                    {email}
                  </td>
                  {columns.map((key) => {
                    const typed = values[email]?.[key] ?? "";
                    const saved = useContacts ? contactValues[email]?.[key] : undefined;
                    const fromContact = !typed.trim() && !!saved;
                    const isMissing = missing.includes(matchKey(key)) && !typed.trim();
                    return (
                      <td key={key} className="px-1.5 py-1">
                        <div className="relative">
                          <input
                            value={fromContact ? saved : typed}
                            onChange={(e) => onCellChange(email, key, e.target.value)}
                            disabled={disabled}
                            placeholder={isMissing ? "Missing" : ""}
                            aria-label={`${key} for ${email}`}
                            className={`${cellInput} ${
                              isMissing
                                ? "border-bad/40 bg-bad-tint placeholder:text-bad"
                                : "border-line bg-surface hover:border-line-strong"
                            } ${fromContact ? "pr-12 text-ink-3" : "text-ink"}`}
                          />
                          {fromContact && (
                            <span
                              title="Filled from saved contacts"
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded bg-ok-tint px-1 font-mono text-[10px] text-ok"
                            >
                              saved
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-1.5 py-1 text-center">
                    <Button
                      variant="danger-ghost"
                      size="icon"
                      icon={FiTrash2}
                      onClick={() => onRemoveRecipient(email)}
                      disabled={disabled}
                      aria-label={`Remove ${email}`}
                      className="h-7 w-7"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line bg-paper px-3 py-2">
        <div className="flex flex-1 items-center gap-1.5">
          <Input
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addRecipient();
              }
            }}
            disabled={disabled}
            placeholder="Add recipient email"
            aria-label="Add recipient email"
            className="h-8 max-w-64 flex-1 font-mono text-[12px]"
          />
          <Button size="sm" variant="ghost" icon={FiPlus} onClick={addRecipient} disabled={disabled}>
            Add
          </Button>
        </div>

        {pageCount > 1 && (
          <div className="flex items-center gap-1.5 font-mono text-[11.5px] text-ink-2">
            <Button
              size="icon"
              variant="ghost"
              icon={FiChevronLeft}
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 0}
              aria-label="Previous page"
              className="h-7 w-7"
            />
            {currentPage + 1} / {pageCount}
            <Button
              size="icon"
              variant="ghost"
              icon={FiChevronRight}
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= pageCount - 1}
              aria-label="Next page"
              className="h-7 w-7"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipientTable;
