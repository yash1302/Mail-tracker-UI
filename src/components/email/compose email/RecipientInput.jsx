import { useState } from "react";
import { FiUsers, FiX } from "react-icons/fi";
import isEmail from "validator/lib/isEmail";
import Badge from "../../common/Badge.jsx";
import { looksLikeList } from "../../../utils/emailList.js";

// On phones, chips past this many collapse behind a "+N more" button.
const PHONE_CHIP_LIMIT = 10;

// Cuts a long address in the middle, so the domain stays visible:
// "first.last+bil…@example.com". The local part gives way first; the domain
// is cut only when it can't fit on its own.
const EmailText = ({ email }) => {
  const at = email.lastIndexOf("@");
  if (at <= 0) return <span className="truncate">{email}</span>;
  return (
    <span className="flex min-w-0">
      <span className={`${at > 4 ? "min-w-[4ch]" : "min-w-0"} truncate`}>
        {email.slice(0, at)}
      </span>
      <span
        className={`${at > 4 ? "max-w-[calc(100%-4ch)]" : "max-w-full"} shrink-0 truncate`}
      >
        {email.slice(at)}
      </span>
    </span>
  );
};

const RecipientInput = ({
  label = "To",
  recipients,
  setRecipients,
  removeRecipient,
  recipientInput,
  setRecipientInput,
  handleRecipientKey,
  onCommit,
  variant = "primary",
  disabled = false,
}) => {
  const isPrimary = variant === "primary";
  const [showAll, setShowAll] = useState(false);
  const hiddenOnPhone = showAll ? 0 : Math.max(0, recipients.length - PHONE_CHIP_LIMIT);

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
            className="h-6 rounded border border-line bg-surface px-2 text-[12px] font-medium text-ink-2 hover:text-ink md:hidden"
          >
            +{hiddenOnPhone.toLocaleString()} more
          </button>
        )}

        <input
          value={recipientInput}
          onChange={(e) => setRecipientInput(e.target.value)}
          onKeyDown={handleRecipientKey}
          onBlur={() => {
            if (!disabled) onCommit(recipientInput);
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (!looksLikeList(text)) return;
            e.preventDefault();
            onCommit(`${recipientInput} ${text}`, true);
          }}
          disabled={disabled}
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

      <p className="text-[12px] text-ink-3">
        Press{" "}
        <kbd className="rounded border border-line bg-paper px-1 font-mono text-[11px] text-ink-2">
          Enter
        </kbd>{" "}
        to add. Click an address to edit it.
      </p>
    </div>
  );
};

export default RecipientInput;
