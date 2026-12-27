import { formatCount } from "../../utils/recipient.js";

const FollowUpQueueCard = ({ counts, FOLLOWUP_THRESHOLD_DAYS }) => {
  const stats = [
    ["Pending", counts?.Pending],
    ["Stopped", counts?.Snoozed],
    ["Completed", counts?.Completed],
  ];

  return (
    <section className="grid grid-cols-1 rounded-lg border border-line bg-surface max-md:hidden md:grid-cols-[1fr_auto]">
      <div className="flex flex-col justify-center gap-1 px-5 py-4">
        <p className="label-caps">Rule</p>
        <p className="text-[14px] text-ink">
          Sent {FOLLOWUP_THRESHOLD_DAYS}+ days ago with no reply recorded
          <span className="text-ink-3"> — these are ready for a nudge.</span>
        </p>
      </div>
      <div className="grid grid-cols-3 divide-x divide-line border-t border-line md:border-t-0 md:border-l">
        {stats.map(([label, value]) => (
          <div key={label} className="flex min-w-28 flex-col gap-2 px-5 py-4">
            <p className="label-caps">{label}</p>
            <p className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
              {formatCount(value ?? 0)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FollowUpQueueCard;
