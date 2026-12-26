import { FiUsers, FiX } from "react-icons/fi";
import Badge from "../../common/Badge.jsx";

const isValidEmail = (email) =>
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/.test(email);

const RecipientInput = ({
  label = "To",
  recipients,
  setRecipients,
  removeRecipient,
  recipientInput,
  setRecipientInput,
  handleRecipientKey,
  addRecipient,
  variant = "primary",
  disabled = false,
}) => {
  const isPrimary = variant === "primary";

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
        {recipients.length > 1 && (
          <Badge tone={isPrimary ? "info" : "neutral"}>
            Mass send · {recipients.length} recipients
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
          const valid = isValidEmail(r);
          return (
            <span
              key={i}
              onClick={() => editRecipient(i)}
              title={valid ? `${r} (click to edit)` : `${r}: invalid email, click to edit`}
              className={`inline-flex h-6 min-w-0 max-w-full cursor-pointer items-center gap-1 rounded border pl-2 pr-0.5 font-mono text-[12px] ${
                valid
                  ? "border-line bg-paper text-ink"
                  : "border-bad/30 bg-bad-tint text-bad"
              }`}
            >
              <span className="truncate">{r}</span>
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

        <input
          value={recipientInput}
          onChange={(e) => setRecipientInput(e.target.value)}
          onKeyDown={handleRecipientKey}
          onBlur={() => {
            if (!disabled && isValidEmail(recipientInput)) addRecipient(recipientInput);
          }}
          disabled={disabled}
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
