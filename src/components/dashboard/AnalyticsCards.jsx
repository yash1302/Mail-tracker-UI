import { FiRefreshCw } from "react-icons/fi";
import Button from "../common/Button.jsx";
import { Select } from "../common/Field.jsx";
import { formatCount } from "../../utils/recipient.js";

const plural = (count, word) => `${formatCount(count)} ${word}${count === 1 ? "" : "s"}`;

const PERIODS = [
  ["today", "Today"],
  ["7d", "Last 7 days"],
  ["30d", "Last 30 days"],
  ["quarter", "This quarter"],
  ["year", "This year"],
];

// Labels and notes wrap rather than truncate: they're short, and a cut-off
// "1,261 with no rep…" hides the number.
const Stat = ({ label, value, note, className = "" }) => (
  <div className={`flex min-w-0 flex-col gap-2 bg-surface px-5 py-4 ${className}`}>
    <p className="label-caps">{label}</p>
    <p className="text-[30px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
      {formatCount(value)}
    </p>
    <p className="text-[12.5px] text-ink-3">{note}</p>
  </div>
);

const AnalyticsCards = ({
  kpi,
  onRefresh,
  isRefreshing = false,
  analyticsFilter,
  setAnalyticsFilter,
}) => {
  const {
    totalSent = 0,
    totalReplied = 0,
    replyRate = 0,
    totalClicked = 0,
    clickRate = 0,
    interestedLeads = 0,
    noResponse = 0,
    uniqueFollowedUp = 0,
    followupNeeded = 0,
    totalDrafts = 0,
  } = kpi;

  const stats = [
    { label: "Sent", value: totalSent, note: plural(totalDrafts, "draft template") },
    { label: "Need a follow-up", value: followupNeeded, note: `${formatCount(uniqueFollowedUp)} already followed up` },
    { label: "Replies recorded", value: totalReplied, note: `${replyRate}% reply rate` },
    { label: "Link clicks", value: totalClicked, note: `${clickRate}% click rate` },
    {
      label: "Clicked, no reply",
      value: interestedLeads,
      note: `${formatCount(Math.max(noResponse, 0))} with no reply recorded`,
      // Spans the row when the cards sit two to a row, so it isn't left alone.
      className: "col-span-2 lg:col-span-1",
    },
  ];

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[13.5px] font-semibold text-ink">Overview</h2>
        <div className="flex items-center gap-2">
          <Select
            aria-label="Period"
            value={analyticsFilter}
            onChange={(e) => setAnalyticsFilter(e.target.value)}
            className="w-36"
          >
            {PERIODS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <Button
            icon={FiRefreshCw}
            onClick={onRefresh}
            loading={isRefreshing}
          >
            {isRefreshing ? "Refreshing" : "Refresh"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-5">
        {stats.map((stat) => (
          <Stat key={stat.label} {...stat} />
        ))}
      </div>
    </section>
  );
};

export default AnalyticsCards;
