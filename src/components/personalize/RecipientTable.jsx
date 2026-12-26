import { useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiPlus, FiTrash2, FiX } from "react-icons/fi";
import isEmail from "validator/lib/isEmail";
import { toast } from "react-toastify";
import { matchKey } from "../../utils/personalization.js";
import Button from "../common/Button.jsx";
import { Input } from "../common/Field.jsx";

const PAGE_SIZE = 25;
// Phones show fewer rows per page: the table has no inner scroll there, so the
// column names stay close to the rows being filled in.
const PHONE_PAGE_SIZE = 10;
const PHONE = "(max-width: 767.98px)";

// Phones: the pinned Email column has room for about 16 characters, and the rows
// often share one long domain, so the part before the @ gets its own line and
// the domain sits under it. Each line cuts at its end with nothing after the
// "…", so no gap shows. Desktop shows the full address.
const PinnedEmail = ({ email }) => {
  const at = email.lastIndexOf("@");
  return (
    <span className="flex w-30 flex-col leading-snug md:hidden">
      <span className="truncate">{at > 0 ? email.slice(0, at) : email}</span>
      {at > 0 && <span className="truncate text-[11px] text-ink-3">{email.slice(at)}</span>}
    </span>
  );
};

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
  const [isPhone] = useState(() => window.matchMedia(PHONE).matches);
  const pageSize = isPhone ? PHONE_PAGE_SIZE : PAGE_SIZE;
  const tableRef = useRef(null);

  // Phones: the pager sits under the rows and the page (not the table) scrolls,
  // so a new page brings its first row back into view instead of leaving the
  // finger at the bottom of it.
  const goToPage = (next) => {
    setPage(next);
    const el = tableRef.current;
    if (!isPhone || !el || el.getBoundingClientRect().top >= 80) return; // 80: under the sticky header
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
  };

  const pageCount = Math.max(1, Math.ceil(targets.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const rows = targets.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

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
    "h-10 md:h-8 w-full rounded border px-2 text-[12.5px] outline-none transition-colors focus:border-ink";

  return (
    <div ref={tableRef} className="overflow-hidden border-y border-line max-md:-mx-3.5 md:rounded-md md:border">
      {/* Below md: no inner vertical scroll (the page scrolls); the table scrolls
          sideways with the Email column pinned to the left edge. */}
      <div className="overflow-x-auto overscroll-x-contain md:max-h-90 md:overflow-auto md:overscroll-auto">
        <table className="w-full border-collapse text-[12.5px]">
          <thead className="sticky top-0 z-10 bg-paper">
            <tr className="border-b border-line">
              <th className="label-caps sticky left-0 z-[1] px-2.5 py-2 text-left font-medium max-md:bg-paper md:px-3 shadow-[inset_-1px_0_0_var(--color-line)] md:static md:min-w-52 md:shadow-none">
                Email
              </th>
              {columns.map((key) => (
                <th key={key} className="min-w-32 whitespace-nowrap md:min-w-36 px-3 py-2 text-left font-medium">
                  <span className="inline-flex items-center gap-1">
                    <code className="font-mono text-[11.5px] text-ink-2">{`{{${key}}}`}</code>
                    {removableColumns.includes(key) && (
                      <button
                        type="button"
                        onClick={() => onRemoveColumn(key)}
                        aria-label={`Remove column ${key}`}
                        className="flex h-5 w-5 items-center justify-center rounded text-ink-3 hover:bg-bad-tint hover:text-bad max-md:-my-3 max-md:h-11 max-md:w-11"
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
                  <td className="sticky left-0 z-[1] bg-paper px-2.5 py-1.5 md:px-3 font-mono text-[12px] text-ink shadow-[inset_-1px_0_0_var(--color-line)] md:static md:max-w-60 md:truncate md:bg-transparent md:shadow-none">
                    <PinnedEmail email={email} />
                    <span className="max-md:hidden">{email}</span>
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
                  <td className="px-1.5 py-1 text-center max-md:px-0 max-md:py-0">
                    <Button
                      variant="danger-ghost"
                      size="icon"
                      icon={FiTrash2}
                      onClick={() => onRemoveRecipient(email)}
                      disabled={disabled}
                      aria-label={`Remove ${email}`}
                      className="h-7 w-7 max-md:h-11 max-md:w-11"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line bg-paper px-3 py-2 md:flex-nowrap">
        <div className="flex flex-1 items-center gap-1.5 max-md:min-w-0 max-md:basis-full">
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
            placeholder={isPhone ? "Add email" : "Add recipient email"}
            aria-label="Add recipient email"
            className="h-8 flex-1 font-mono text-[12px] max-md:h-10 max-md:w-0 max-md:min-w-0 md:max-w-64"
          />
          <Button
            size="sm"
            variant="ghost"
            icon={FiPlus}
            onClick={addRecipient}
            disabled={disabled}
            className="max-md:h-10"
          >
            Add
          </Button>
        </div>

        {pageCount > 1 && (
          <div className="flex items-center gap-1.5 font-mono text-[11.5px] text-ink-2 max-md:basis-full max-md:justify-between">
            <Button
              size="icon"
              variant="ghost"
              icon={FiChevronLeft}
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 0}
              aria-label="Previous page"
              className="h-7 w-7 max-md:h-11 max-md:w-11"
            />
            {currentPage + 1} / {pageCount}
            <Button
              size="icon"
              variant="ghost"
              icon={FiChevronRight}
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= pageCount - 1}
              aria-label="Next page"
              className="h-7 w-7 max-md:h-11 max-md:w-11"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipientTable;
