import { useId, useState } from "react";
import { FiUsers, FiX } from "react-icons/fi";
import isEmail from "validator/lib/isEmail";
import Badge from "../../common/Badge.jsx";
import EmailText from "../../common/EmailText.jsx";
import { looksLikeList } from "../../../utils/emailList.js";
import useRecipientSuggestions from "../../../hooks/useRecipientSuggestions.js";

// On phones, chips past this many collapse behind a "+N more" button.
const PHONE_CHIP_LIMIT = 10;

const RecipientInput = ({
  label = "To",
  recipients,
  setRecipients,
  removeRecipient,
  recipientInput,
  setRecipientInput,
  handleRecipientKey,
  onCommit,
  // Every address already in To, CC or BCC: never suggested again.
  usedEmails = recipients,
  variant = "primary",
  disabled = false,
}) => {
  const isPrimary = variant === "primary";
  const [showAll, setShowAll] = useState(false);
  const hiddenOnPhone = showAll ? 0 : Math.max(0, recipients.length - PHONE_CHIP_LIMIT);

  const listId = useId();
  const [focused, setFocused] = useState(false);
  // What was typed when the list was closed with Escape; typing on reopens it.
  const [closedFor, setClosedFor] = useState(null);
  // The row chosen with the arrow keys, for this text only.
  const [picked, setPicked] = useState({ text: "", index: -1 });

  const suggestions = useRecipientSuggestions(recipientInput, {
    active: focused && !disabled,
    exclude: usedEmails,
  });
  const open = suggestions.length > 0 && closedFor !== recipientInput;
  // Enter takes the first row, unless what's typed is already a full address:
  // then Enter must add exactly that ("jo@x.co", not "jo@x.com").
  const firstIndex = isEmail(recipientInput.trim()) ? -1 : 0;
  const pickedIndex = picked.text === recipientInput ? picked.index : -1;
  const activeIndex = pickedIndex >= 0 ? Math.min(pickedIndex, suggestions.length - 1) : firstIndex;

  const handleKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return;
    if (open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const count = suggestions.length;
        const step = e.key === "ArrowDown" ? 1 : -1;
        const from = activeIndex < 0 && step < 0 ? 0 : activeIndex;
        setPicked({ text: recipientInput, index: (from + step + count) % count });
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setClosedFor(recipientInput);
        return;
      }
      if ((e.key === "Enter" || (e.key === "Tab" && !e.shiftKey)) && activeIndex >= 0) {
        // Tab adds the address and still moves to the next field.
        if (e.key === "Enter") e.preventDefault();
        onCommit(suggestions[activeIndex].email);
        return;
      }
    }
    handleRecipientKey(e);
  };

  const editRecipient = (index) => {
    if (disabled) return;
    const email = recipients[index];
    setRecipients((prev) => prev.filter((_, i) => i !== index));
    setRecipientInput(email);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <span className="label-caps flex items-center gap-1.5">
          <FiUsers size={11} />
          {label}
        </span>
        {isPrimary && recipients.length > 1 && (
          <Badge tone="info">
            Mass send · {recipients.length.toLocaleString()} recipients
          </Badge>
        )}
      </div>

      <div className="relative">
        <div
          onClick={(e) => !disabled && e.currentTarget.querySelector("input")?.focus()}
          className={`flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1.5 transition-colors focus-within:border-ink ${
            disabled ? "bg-paper opacity-50" : "cursor-text hover:border-line-strong"
          }`}
        >
          {recipients.map((r, i) => {
            const valid = isEmail(r);
            const phoneHidden = hiddenOnPhone > 0 && i >= PHONE_CHIP_LIMIT;
            return (
              <span
                key={i}
                onClick={() => editRecipient(i)}
                title={valid ? `${r} (click to edit)` : `${r}: invalid email, click to edit`}
                className={`${phoneHidden ? "hidden md:inline-flex" : "inline-flex"} h-6 min-w-0 max-w-full cursor-pointer items-center gap-1 rounded border pl-2 pr-0.5 font-mono text-[12px] ${
                  valid
                    ? "border-line bg-paper text-ink"
                    : "border-bad/30 bg-bad-tint text-bad"
                }`}
              >
                <EmailText email={r} />
                <button
                  type="button"
                  aria-label={`Remove ${r}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!disabled) removeRecipient(r);
                  }}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-ink-3 hover:bg-paper-2 hover:text-ink"
                >
                  <FiX size={11} />
                </button>
              </span>
            );
          })}

          {hiddenOnPhone > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowAll(true);
              }}
              className="h-8 rounded border border-line bg-surface px-2.5 text-[12px] font-medium text-ink-2 hover:text-ink md:hidden"
            >
              +{hiddenOnPhone.toLocaleString()} more
            </button>
          )}

          <input
            value={recipientInput}
            onChange={(e) => setRecipientInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              setClosedFor(null);
              if (!disabled) onCommit(recipientInput);
            }}
            onPaste={(e) => {
              const text = e.clipboardData.getData("text");
              if (!looksLikeList(text)) return;
              e.preventDefault();
              onCommit(`${recipientInput} ${text}`, true);
            }}
            disabled={disabled}
            role="combobox"
            aria-expanded={open}
            aria-autocomplete="list"
            aria-controls={open ? listId : undefined}
            aria-activedescendant={open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
            autoComplete="off"
            inputMode="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-label={`${label} recipients`}
            placeholder={
              recipients.length === 0
                ? `${label.toLowerCase()}@example.com`
                : "Add another email"
            }
            className="min-w-0 basis-48 grow border-none bg-transparent px-1 font-mono text-[12.5px] text-ink outline-none placeholder:font-sans placeholder:text-ink-3"
          />
        </div>

        {open && (
          // z-[5]: over the fields below, under the phone's sticky header (z-10).
          <ul
            id={listId}
            role="listbox"
            aria-label="Suggested addresses"
            // Keeps focus in the field, so its blur doesn't run before the click.
            onMouseDown={(e) => e.preventDefault()}
            className="absolute inset-x-0 top-full z-[5] mt-1 rounded-md border border-line bg-surface p-1 shadow-[0_8px_24px_rgb(23_23_26/0.12)]"
          >
            {suggestions.map(({ email, name, company }, i) => (
              <li
                key={email}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === activeIndex}
                title={email}
                onClick={() => onCommit(email)}
                className={`flex h-11 cursor-pointer items-center gap-3 rounded px-2 text-ink hover:bg-paper-2 active:bg-paper-2 md:h-8 ${
                  i === activeIndex ? "bg-paper-2" : ""
                }`}
              >
                <span className="min-w-0 font-mono text-[12.5px]">
                  <EmailText email={email} />
                </span>
                {(name || company) && (
                  <span className="ml-auto max-w-[45%] shrink-0 truncate text-[12px] text-ink-3">
                    {name || company}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-[12px] text-ink-3">
        Press{" "}
        <kbd className="rounded border border-line bg-paper px-1 font-mono text-[11px] text-ink-2">
          Enter
        </kbd>{" "}
        to add. <span className="md:hidden">Tap</span>
        <span className="hidden md:inline">Click</span> an address to edit it.
      </p>
    </div>
  );
};

export default RecipientInput;
