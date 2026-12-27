import { FiSearch, FiPlus, FiRefreshCw } from "react-icons/fi";
import Button from "../../common/Button.jsx";
import { Select } from "../../common/Field.jsx";
import { formatCount } from "../../../utils/recipient.js";

const STATUSES = ["All", "Replied", "Follow-ups", "Clicked", "Hot Leads"];
// At 320px with the 16px touch font, "Search email or subject" is cut mid-word.
const PHONE = "(max-width: 767.98px)";

const SentEmailsHeader = ({
  filtered,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  setTab,
  isLoading = false,
  isRefreshing = false,
  onRefresh,
}) => {
  const isPhone = window.matchMedia(PHONE).matches;
  return (
    <div className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line px-4 py-2.5">
      <div className="flex items-baseline gap-2">
        <h2 className="text-[13.5px] font-semibold text-ink">Conversations</h2>
        {!isLoading && (
          <span className="font-mono text-[11px] text-ink-3">{formatCount(filtered.length)}</span>
        )}
      </div>

      {/* Phones: icon only, beside the title, so the search field keeps its width. */}
      <button
        type="button"
        aria-label={isRefreshing ? "Refreshing" : "Refresh"}
        disabled={!onRefresh || isLoading || isRefreshing}
        onClick={onRefresh}
        className="-my-1.5 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-2 active:bg-paper-2 disabled:opacity-50 sm:hidden"
      >
        <FiRefreshCw
          size={16}
          className={isRefreshing ? "animate-spin motion-reduce:animate-none" : ""}
        />
      </button>

      <div className="flex w-full items-center gap-2 sm:w-auto">
        <div className="relative min-w-0 flex-1 sm:flex-none">
          <FiSearch
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isPhone ? "Search" : "Search email or subject"}
            aria-label="Search conversations"
            enterKeyHint="search"
            disabled={isLoading}
            className="h-9 w-full rounded-md border border-line bg-surface pl-8 pr-3 text-[13px] text-ink outline-none placeholder:text-ink-3 hover:border-line-strong focus:border-ink disabled:opacity-50 sm:w-56"
          />
        </div>
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          disabled={isLoading}
          className="w-28 shrink-0 sm:w-36"
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </Select>
        <div className="hidden sm:block">
          <Button
            icon={FiRefreshCw}
            loading={isRefreshing}
            disabled={!onRefresh || isLoading}
            onClick={onRefresh}
          >
            {isRefreshing ? "Refreshing" : "Refresh"}
          </Button>
        </div>
        {/* The Compose tab sits right above on narrow screens. */}
        <div className="hidden sm:block">
          <Button variant="primary" icon={FiPlus} onClick={() => setTab("compose")}>
            Compose
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SentEmailsHeader;
