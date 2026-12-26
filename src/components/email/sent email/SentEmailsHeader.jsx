import { FiSearch, FiPlus } from "react-icons/fi";
import Button from "../../common/Button.jsx";
import { Select } from "../../common/Field.jsx";

const STATUSES = ["All", "Replied", "Follow-ups", "Clicked", "Hot Leads"];

const SentEmailsHeader = ({
  filtered,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  setTab,
  isLoading = false,
}) => (
  <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
    <div className="flex items-baseline gap-2">
      <h2 className="text-[13.5px] font-semibold text-ink">Conversations</h2>
      {!isLoading && (
        <span className="font-mono text-[11px] text-ink-3">{filtered.length}</span>
      )}
    </div>

    <div className="flex items-center gap-2">
      <div className="relative">
        <FiSearch
          size={14}
          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search email or subject"
          aria-label="Search conversations"
          disabled={isLoading}
          className="h-9 w-56 rounded-md border border-line bg-surface pl-8 pr-3 text-[13px] text-ink outline-none placeholder:text-ink-3 hover:border-line-strong focus:border-ink disabled:opacity-50"
        />
      </div>
      <Select
        aria-label="Filter by status"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        disabled={isLoading}
        className="w-36"
      >
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </Select>
      <Button variant="primary" icon={FiPlus} onClick={() => setTab("compose")}>
        Compose
      </Button>
    </div>
  </div>
);

export default SentEmailsHeader;
