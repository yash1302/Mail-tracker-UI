import { FiBold, FiItalic, FiLoader, FiPlus, FiTrash2, FiZap } from "react-icons/fi";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Button from "../common/Button.jsx";
import { Input } from "../common/Field.jsx";
import VariablePicker from "../personalize/VariablePicker.jsx";
import { placeholderFor } from "../../utils/personalization.js";
import { AI_STEP_COUNT, MAX_STEPS, MAX_WAIT_DAYS, dayLabel, estimateDates } from "../../utils/autoFollowUps.js";

const toolButton =
  "flex h-9 w-9 items-center justify-center rounded text-ink-2 md:h-7 md:w-7 hover:bg-paper-2 hover:text-ink disabled:opacity-40";

const StepBody = ({ id, label, value, onChange, variableKeys, invalid, disabled }) => {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        id: `${id}-body`,
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        class:
          "w-full px-3 py-2.5 text-[13.5px] leading-relaxed text-ink min-h-24 outline-none max-md:[overflow-wrap:anywhere]",
      },
    },
  });

  return (
    <div
      className={`rounded-md border bg-surface transition-colors ${
        invalid ? "border-bad" : "border-line focus-within:border-ink"
      }`}
    >
      <div className="flex items-center gap-0.5 rounded-t-md border-b border-line bg-paper p-1">
        <button
          type="button"
          aria-label="Bold"
          onClick={() => editor?.chain().focus().toggleBold().run()}
          disabled={disabled}
          className={toolButton}
        >
          <FiBold size={13} />
        </button>
        <button
          type="button"
          aria-label="Italic"
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          disabled={disabled}
          className={toolButton}
        >
          <FiItalic size={13} />
        </button>
        <div className="ml-auto">
          <VariablePicker
            extraKeys={variableKeys}
            onInsert={(key) => editor?.chain().focus().insertContent(placeholderFor(key)).run()}
            disabled={disabled}
          />
        </div>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
};

// The follow-ups to send: for each, how long to wait and what it says. The text is
// always in full view, because the user must have read it before turning it on.
// `sentCount` numbers them after the ones already sent; `from` is when the email
// before the first one goes (or went) out.
const StepsEditor = ({
  series,
  from,
  turnOn = false,
  sentCount = 0,
  aiSource,
  aiHint,
  variableKeys = [],
  disabled = false,
}) => {
  const { steps, error, undo, generating, remindBefore } = series;
  const dates = estimateDates(steps, from, turnOn);
  const room = MAX_STEPS - sentCount;
  const busy = disabled || generating;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button
          icon={FiZap}
          loading={generating}
          disabled={disabled || !aiSource}
          onClick={() => series.generate(aiSource, room)}
          className="max-md:h-11"
        >
          {generating ? "Writing" : `Write ${Math.min(AI_STEP_COUNT, room)} with AI`}
        </Button>
        <p className="min-w-0 flex-1 basis-48 text-[12.5px] leading-relaxed text-ink-3">
          {aiSource ? "Drafted from your original email. You can edit every word." : aiHint}
        </p>
      </div>

      {undo && (
        <p role="status" className="flex items-center gap-2 text-[12.5px] text-ink-2">
          {undo.text}
          <button
            type="button"
            onClick={series.restore}
            className="font-medium text-ink underline underline-offset-4 max-md:-my-3 max-md:py-3"
          >
            Undo
          </button>
        </p>
      )}

      <ol className="flex flex-col gap-5" aria-busy={generating || undefined}>
        {steps.map((step, i) => {
          const number = sentCount + i + 1;
          const problem = error?.id === step.id ? error : null;
          return (
            <li key={step.id} className={`flex flex-col gap-2 ${generating ? "pointer-events-none opacity-50" : ""}`}>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[13px] font-semibold text-ink">Follow-up {number}</p>
                <Button
                  variant="danger-ghost"
                  size="icon"
                  icon={FiTrash2}
                  onClick={() => series.remove(step.id)}
                  disabled={busy}
                  aria-label={`Remove follow-up ${number}`}
                  title="Remove"
                  className="-my-1.5 max-md:-mr-2 max-md:h-11 max-md:w-11"
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-2">
                <label htmlFor={`${step.id}-waitDays`}>Send</label>
                <Input
                  id={`${step.id}-waitDays`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={MAX_WAIT_DAYS}
                  value={step.waitDays}
                  onChange={(e) => series.update(step.id, { waitDays: e.target.value })}
                  disabled={busy}
                  aria-invalid={problem?.field === "waitDays" || undefined}
                  aria-describedby={`${step.id}-when`}
                  className={`w-16! text-center tabular-nums max-md:h-11! ${
                    problem?.field === "waitDays" ? "border-bad!" : ""
                  }`}
                />
                <span id={`${step.id}-when`}>
                  {Number(step.waitDays) === 1 ? "day" : "days"} after{" "}
                  {number === 1 ? "your email" : `follow-up ${number - 1}`}
                </span>
                {dates[i] && (
                  <span className="whitespace-nowrap font-mono text-[11.5px] text-ink-3 max-md:basis-full md:ml-auto">
                    about {dayLabel(dates[i])}
                  </span>
                )}
              </div>
              <StepBody
                id={step.id}
                label={`Follow-up ${number} message`}
                value={step.body}
                onChange={(body) => series.update(step.id, { body })}
                variableKeys={variableKeys}
                invalid={problem?.field === "body"}
                disabled={busy}
              />
              {problem && (
                <p role="alert" className="text-[12.5px] text-bad">
                  {problem.message}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {generating && !steps.length && (
        <p className="flex items-center gap-2 text-[13px] text-ink-2">
          <FiLoader size={14} className="animate-spin" /> Writing follow-ups from your email…
        </p>
      )}

      {steps.length < room && (
        <Button icon={FiPlus} onClick={series.add} disabled={busy} className="self-start max-md:h-11">
          {steps.length ? "Add another follow-up" : "Write one yourself"}
        </Button>
      )}

      <label className="flex cursor-pointer items-start gap-2 text-[13px] leading-relaxed text-ink max-md:py-2">
        <input
          type="checkbox"
          checked={remindBefore}
          disabled={busy}
          onChange={(e) => series.setRemindBefore(e.target.checked)}
          className="mt-1 h-3.5 w-3.5 shrink-0 accent-ink"
        />
        <span>
          Email me a day before each one
          <span className="block text-[12.5px] text-ink-3">So you can check Gmail for a reply first.</span>
        </span>
      </label>

      <p className="border-t border-line pt-3 text-[12.5px] leading-relaxed text-ink-2">
        They go out in the same Gmail thread and stop when a reply is recorded. Mail Tracker only
        knows about replies you opened with the add-on or marked yourself, so if someone replies,
        do one of those.
      </p>
    </div>
  );
};

export default StepsEditor;
