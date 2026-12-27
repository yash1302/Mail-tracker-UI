import { FiRepeat } from "react-icons/fi";
import StepsEditor from "./StepsEditor.jsx";
import { hasText } from "../../utils/autoFollowUps.js";
import { formatCount } from "../../utils/recipient.js";

// "Automatic follow-ups" in the compose form and the scheduled email dialog: a
// checkbox that opens the editor. The text stays in view while it is on, so nothing
// is turned on unread.
const ComposeFollowUps = ({
  series,
  subject,
  body,
  from,
  recipientCount = 1,
  variableKeys,
  disabled,
}) => {
  const count = series.steps.length;
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-line bg-paper p-3.5">
      <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-ink max-md:-my-1.5 max-md:min-h-11">
        <input
          type="checkbox"
          checked={series.enabled}
          disabled={disabled}
          onChange={(e) => series.setEnabled(e.target.checked)}
          className="h-3.5 w-3.5 shrink-0 accent-ink"
        />
        <FiRepeat size={13} className="text-ink-3" />
        Automatic follow-ups
      </label>

      {series.enabled && (
        <>
          <StepsEditor
            series={series}
            from={from}
            aiSource={subject.trim() && hasText(body) ? { subject, body } : null}
            aiHint="Write your subject and message first, then AI can draft follow-ups from them."
            variableKeys={variableKeys}
            disabled={disabled}
          />
          {recipientCount > 1 && count > 0 && (
            <p className="text-[12.5px] leading-relaxed text-ink-2">
              Up to {formatCount(recipientCount * count)} more emails for {formatCount(recipientCount)}{" "}
              people. Each person&apos;s follow-ups stop on their own.
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default ComposeFollowUps;
