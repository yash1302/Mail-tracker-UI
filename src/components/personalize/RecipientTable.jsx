import { useState } from "react";
import { FiChevronLeft, FiChevronRight, FiPlus, FiTrash2, FiX } from "react-icons/fi";
import isEmail from "validator/lib/isEmail";
import { toast } from "react-toastify";
import { matchKey } from "../../utils/personalization.js";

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

  return (
    <div className="border border-slate-200 rounded-[10px] overflow-hidden">
      <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
        <table className="w-full border-collapse text-[12.5px]">
          <thead className="sticky top-0 bg-slate-50 z-10">
            <tr className="border-b border-slate-200">
              <th className="text-left px-[10px] py-[8px] text-[10.5px] font-bold text-slate-400 uppercase tracking-[0.05em] min-w-[200px]">
                Email
              </th>
              {columns.map((key) => (
                <th
                  key={key}
                  className="text-left px-[10px] py-[8px] text-[10.5px] font-bold text-slate-500 min-w-[140px] whitespace-nowrap"
                >
                  <span className="inline-flex items-center gap-[4px]">
                    <code className="text-indigo-500">{`{{${key}}}`}</code>
                    {removableColumns.includes(key) && (
                      <button
                        type="button"
                        onClick={() => onRemoveColumn(key)}
                        aria-label={`Remove column ${key}`}
                        className="text-slate-300 hover:text-red-500 cursor-pointer"
                      >
                        <FiX size={11} />
                      </button>
                    )}
                  </span>
                </th>
              ))}
              <th className="w-[36px]" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + 2}
                  className="px-[10px] py-[24px] text-center text-[12.5px] text-slate-400"
                >
                  No recipients yet. Add emails in To, below, or upload a CSV sheet.
                </td>
              </tr>
            )}
            {rows.map((email) => {
              const missing = missingByEmail[email] || [];
              return (
                <tr key={email} className="border-b border-slate-100 last:border-b-0">
                  <td className="px-[10px] py-[6px] text-slate-700 font-medium truncate max-w-[240px]">
                    {email}
                  </td>
                  {columns.map((key) => {
                    const typed = values[email]?.[key] ?? "";
                    const saved = useContacts ? contactValues[email]?.[key] : undefined;
                    const fromContact = !typed.trim() && !!saved;
                    const isMissing = missing.includes(matchKey(key)) && !typed.trim();
                    return (
                      <td key={key} className="px-[6px] py-[4px]">
                        <div className="relative">
                          <input
                            value={fromContact ? saved : typed}
                            onChange={(e) => onCellChange(email, key, e.target.value)}
                            disabled={disabled}
                            placeholder={isMissing ? "Missing" : ""}
                            className={`w-full rounded-[7px] border px-[8px] py-[5px] text-[12.5px] outline-none focus:border-indigo-500 ${
                              isMissing
                                ? "border-red-300 bg-red-50 placeholder:text-red-400"
                                : "border-slate-200 bg-white"
                            } ${fromContact ? "pr-[46px] text-slate-500" : "text-slate-700"}`}
                          />
                          {fromContact && (
                            <span
                              title="Filled from saved contacts"
                              className="absolute right-[6px] top-1/2 -translate-y-1/2 text-[9.5px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-full px-[5px]"
                            >
                              saved
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-[6px] py-[4px] text-center">
                    <button
                      type="button"
                      onClick={() => onRemoveRecipient(email)}
                      disabled={disabled}
                      aria-label={`Remove ${email}`}
                      className="p-[5px] rounded-md text-slate-300 hover:text-red-500 hover:bg-red-50 cursor-pointer disabled:opacity-50"
                    >
                      <FiTrash2 size={12} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between gap-[10px] px-[10px] py-[8px] border-t border-slate-200 bg-slate-50">
        <div className="flex items-center gap-[6px] flex-1">
          <input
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
            className="flex-1 max-w-[260px] rounded-[7px] border border-slate-200 bg-white px-[8px] py-[5px] text-[12px] outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={addRecipient}
            disabled={disabled}
            className="flex items-center gap-[4px] px-[9px] py-[5px] rounded-[7px] text-[12px] font-semibold text-indigo-500 hover:bg-indigo-50 cursor-pointer disabled:opacity-50"
          >
            <FiPlus size={12} /> Add
          </button>
        </div>

        {pageCount > 1 && (
          <div className="flex items-center gap-[6px] text-[11.5px] text-slate-500">
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 0}
              aria-label="Previous page"
              className="p-[4px] rounded hover:bg-white cursor-pointer disabled:opacity-40"
            >
              <FiChevronLeft size={13} />
            </button>
            {currentPage + 1} / {pageCount}
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= pageCount - 1}
              aria-label="Next page"
              className="p-[4px] rounded hover:bg-white cursor-pointer disabled:opacity-40"
            >
              <FiChevronRight size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipientTable;
