import { FiRefreshCw } from "react-icons/fi";
import Button from "../common/Button.jsx";
import { Select } from "../common/Field.jsx";

const PERIODS = [
  ["today", "Today"],
  ["7d", "Last 7 days"],
  ["30d", "Last 30 days"],
  ["quarter", "This quarter"],
  ["year", "This year"],
];

const Stat = ({ label, value, note }) => (
  <div className="flex min-w-0 flex-col gap-2 px-5 py-4">
    <p className="label-caps truncate">{label}</p>
    <p className="text-[30px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
      {value}
    </p>
    <p className="truncate text-[12.5px] text-ink-3">{note}</p>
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
    { label: "Sent", value: totalSent, note: `${totalDrafts} draft templates` },
    { label: "Need a follow-up", value: followupNeeded, note: `${uniqueFollowedUp} already followed up` },
    { label: "Replies recorded", value: totalReplied, note: `${replyRate}% reply rate` },
    { label: "Link clicks", value: totalClicked, note: `${clickRate}% click rate` },
    { label: "Clicked, no reply", value: interestedLeads, note: `${Math.max(noResponse, 0)} with no reply recorded` },
  ];

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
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

      <div className="grid grid-cols-2 divide-line rounded-lg border border-line bg-surface md:grid-cols-5 md:divide-x">
        {stats.map((stat) => (
          <Stat key={stat.label} {...stat} />
        ))}
      </div>
    </section>
  );
};

export default AnalyticsCards;
