import { formatCount } from "../../utils/recipient.js";

const TABS = [
  ["Pending", "Pending"],
  ["Snoozed", "Stopped"],
  ["All", "All"],
];

const FilterTabs = ({ filter, setFilter, counts }) => (
  <div role="tablist" className="flex gap-0.5 rounded-md border border-line bg-paper p-0.5">
    {TABS.map(([key, label]) => {
      const active = filter === key;
      return (
        <button
          key={key}
          role="tab"
          aria-selected={active}
          onClick={() => setFilter(key)}
          className={`flex h-7 items-center gap-1.5 rounded px-2.5 text-[12.5px] transition-colors ${
            active
              ? "bg-surface font-medium text-ink shadow-[0_0_0_1px_var(--color-line)]"
              : "text-ink-3 hover:text-ink"
          }`}
        >
          {label}
          <span className="font-mono text-[11px] text-ink-3">{formatCount(counts?.[key] ?? 0)}</span>
        </button>
      );
    })}
  </div>
);

export default FilterTabs;
