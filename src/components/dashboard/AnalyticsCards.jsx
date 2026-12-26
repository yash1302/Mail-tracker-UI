import { FiRefreshCw } from "react-icons/fi";
import Button from "../common/Button.jsx";
import { Select } from "../common/Field.jsx";
import Skeleton from "../common/Skeleton.jsx";
import { formatCount } from "../../utils/recipient.js";

const plural = (count, word) => `${formatCount(count)} ${word}${count === 1 ? "" : "s"}`;

// A rate from the backend may be an unrounded average (9.999999999999998) or
// missing: show at most one decimal, and a dash when there is no number.
const PERCENT = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const rate = (value) =>
  value === null || value === undefined || !Number.isFinite(Number(value))
    ? "—%"
    : `${PERCENT.format(Number(value))}%`;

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
  isLoading = false,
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
    { label: "Replies recorded", value: totalReplied, note: `${rate(replyRate)} reply rate` },
    { label: "Link clicks", value: totalClicked, note: `${rate(clickRate)} click rate` },
    {
      label: "Clicked, no reply",
      value: interestedLeads,
      note: `${formatCount(Math.max(noResponse, 0))} with no reply recorded`,
      // Spans the row when the cards sit two to a row, so it isn't left alone.
      className: "col-span-2 lg:col-span-1",
    },
  ];

  // Phones: one sideways strip of small tiles, shorter labels, and the
  // numbers people check most (sent, replies) first.
  const phoneTiles = [
    { label: "Sent", value: totalSent, note: plural(totalDrafts, "draft template") },
    { label: "Replies", value: totalReplied, note: `${rate(replyRate)} reply rate` },
    { label: "Link clicks", value: totalClicked, note: `${rate(clickRate)} click rate` },
    { label: "Need follow-up", value: followupNeeded, note: `${formatCount(uniqueFollowedUp)} followed up` },
    { label: "Clicked, no reply", value: interestedLeads, note: `${formatCount(Math.max(noResponse, 0))} no reply` },
  ];

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 max-md:gap-2 max-md:px-1">
        <h2 className="text-[13.5px] font-semibold text-ink">Overview</h2>
        <div className="flex items-center gap-2 max-md:gap-1">
          <Select
            aria-label="Period"
            value={analyticsFilter}
            onChange={(e) => setAnalyticsFilter(e.target.value)}
            // Phones: a borderless 44px pull-down, like a native menu button.
            className="w-36 max-md:w-auto max-md:[&>select]:h-11 max-md:[&>select]:border-transparent max-md:[&>select]:bg-transparent max-md:[&>select]:font-medium max-md:[&>select]:text-ink-2"
          >
            {PERIODS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label={isRefreshing ? "Refreshing" : "Refresh"}
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-md text-ink-2 transition-colors duration-100 active:bg-paper-2 md:hidden"
          >
            <FiRefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
          </button>
          <Button
            icon={FiRefreshCw}
            onClick={onRefresh}
            loading={isRefreshing}
            className="max-md:hidden"
          >
            {isRefreshing ? "Refreshing" : "Refresh"}
          </Button>
        </div>
      </div>

      {/* Phones: runs to the page edges (cancels <main>'s px-4) and fades at both
          ends, like the Scheduled filter chips; the cut-off third tile shows
          the strip scrolls sideways. scroll-px-4 snaps tiles to the page margin,
          not under the faded edge. */}
      <div className="-mx-4 scroll-px-4 overflow-x-auto overscroll-x-contain px-4 [mask-image:linear-gradient(to_right,transparent,black_16px,black_calc(100%-16px),transparent)] [scrollbar-width:none] md:hidden">
        <ul className="flex snap-x snap-mandatory gap-2 pb-1">
          {phoneTiles.map(({ label, value, note }) => (
            <li
              key={label}
              className="flex min-w-[132px] shrink-0 snap-start flex-col gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-3"
            >
              <p className="label-caps whitespace-nowrap">{label}</p>
              {/* While loading: blocks the size of the text, so nothing jumps
                  (a 0 that turns into 128,400 reads as real data). */}
              {isLoading ? (
                <>
                  <Skeleton className="h-[26px] w-16" />
                  <Skeleton className="my-[3px] h-3 w-24" />
                </>
              ) : (
                <>
                  <p className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
                    {formatCount(value)}
                  </p>
                  <p className="text-[12px] leading-snug text-ink-3">{note}</p>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line max-md:hidden lg:grid-cols-5">
        {stats.map((stat) => (
          <Stat key={stat.label} {...stat} />
        ))}
      </div>
    </section>
  );
};

export default AnalyticsCards;
