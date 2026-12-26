// Layout 1, "Inbox": axis = familiar list. A segmented control with counts
// replaces the stats card, search and filter stick under the title, and each
// row is one tap to the follow-up form with the other actions in a •••.
import { useState } from "react";
import { FiCheck, FiChevronRight, FiCornerUpLeft, FiPause, FiPlay, FiRefreshCw, FiSearch, FiUser } from "react-icons/fi";
import { toast } from "react-toastify";
import Avatar from "../../components/common/Avatar.jsx";
import Badge from "../../components/common/Badge.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Menu from "../../components/common/Menu.jsx";
import { Input } from "../../components/common/Field.jsx";
import { daysSince, formatCount, recipientEmail, recipientIdentity } from "../../utils/recipient.js";
import { FOLLOWUP_THRESHOLD_DAYS, actionsFor, ageTone, idOf, matches, stateLabel, useProtoQueue } from "./shared.js";

const ICONS = { replied: FiCornerUpLeft, snooze: FiPause, complete: FiCheck, resume: FiPlay };

const SEGMENTS = [
  ["Pending", "Pending"],
  ["Stopped", "Stopped"],
  ["Completed", "Done"],
  ["All", "All"],
];

const Row = ({ row, onOpen, act }) => {
  const { title, subtitle, via } = recipientIdentity(row);
  const email = recipientEmail(row);
  const days = daysSince(row);
  const state = stateLabel(row);
  const actions = actionsFor(row);
  return (
    <li className={`flex items-stretch border-b border-line last:border-b-0 ${row.status === "Completed" ? "opacity-60" : ""}`}>
      <button
        type="button"
        onClick={() => onOpen(row)}
        className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 pr-1 text-left transition-colors duration-100 active:bg-paper"
      >
        <span className="self-start">
          <Avatar name={title} size="sm" fallback={<FiUser size={13} aria-hidden="true" />} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-start justify-between gap-2">
            <span dir="auto" className="line-clamp-2 min-w-0 text-[14px] font-medium leading-5 text-ink [overflow-wrap:anywhere]">
              {title || "Unknown recipient"}
            </span>
            {days !== null && (
              <span className={`shrink-0 font-mono text-[12px] leading-5 tabular-nums ${ageTone(days)}`}>{days}d</span>
            )}
          </span>
          {subtitle && <span dir="auto" className="truncate text-[13px] text-ink-2">{subtitle}</span>}
          <span className="flex min-w-0 gap-1 font-mono text-[11px] text-ink-3">
            {email && <EmailText email={email} />}
            {via && <span className="shrink-0">· {via}</span>}
          </span>
          {state && <Badge tone={row.status === "Completed" ? "ok" : "neutral"} className="mt-1 self-start">{state}</Badge>}
        </span>
        {!actions.length && <FiChevronRight size={16} className="shrink-0 text-ink-3" aria-hidden="true" />}
      </button>
      {actions.length > 0 && (
        // 44px hit area around the 36px ••• trigger.
        <span className="flex w-12 shrink-0 items-start justify-center pt-2.5">
          <Menu
            label={`More actions for ${title}`}
            items={actions.map(([key, label]) => ({ label, icon: ICONS[key], onSelect: () => act(row, key) }))}
          />
        </span>
      )}
    </li>
  );
};

const InboxLayout = ({ openFollowup, openThread }) => {
  const { rows, counts, act } = useProtoQueue();
  const [filter, setFilter] = useState("Pending");
  const [search, setSearch] = useState("");
  const visible = rows.filter((r) => matches(r, filter, search));

  return (
    <div className="flex flex-col pb-5">
      <p className="text-[13px] leading-relaxed text-ink-3">
        Sent {FOLLOWUP_THRESHOLD_DAYS}+ days ago with no reply recorded.
      </p>

      {/* Sticks under the Navbar while the list scrolls; -top-5 cancels <main>'s py-5. */}
      <div className="sticky -top-5 z-10 -mx-4 mt-3 flex flex-col gap-2.5 border-b border-line bg-paper px-4 pb-3 pt-2">
        <div role="tablist" aria-label="Filter follow-ups" className="grid grid-cols-4 gap-0.5 rounded-lg bg-paper-2 p-0.5">
          {SEGMENTS.map(([key, label]) => {
            const active = filter === key;
            return (
              <button
                key={key}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(key)}
                className={`flex h-10 flex-col items-center justify-center rounded-md text-[12px] leading-tight transition-colors duration-100 ${
                  active ? "bg-surface font-medium text-ink shadow-[0_0_0_1px_var(--color-line)]" : "text-ink-3 active:bg-paper"
                }`}
              >
                {label}
                <span className="font-mono text-[11px] tabular-nums text-ink-3">{formatCount(counts[key])}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1">
          <div className="relative min-w-0 flex-1">
            <FiSearch size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              aria-label="Search follow-ups"
              enterKeyHint="search"
              className="h-11! pl-8"
            />
          </div>
          <button
            type="button"
            aria-label="Refresh"
            onClick={() => toast.info("Demo mode — data is simulated.")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-2 active:bg-paper-2"
          >
            <FiRefreshCw size={16} />
          </button>
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">
        {visible.length ? (
          <ul>
            {visible.map((row) => (
              <Row
                key={idOf(row)}
                row={row}
                act={act}
                onOpen={(r) => (r.status === "Pending" ? openFollowup(r) : openThread(r))}
              />
            ))}
          </ul>
        ) : search ? (
          <EmptyState icon={FiSearch} title="No matches" description={`Nothing in this view matches "${search}".`} />
        ) : (
          <EmptyState icon={FiCheck} title="Nothing to chase" description="No follow-ups in this view right now." />
        )}
      </div>
    </div>
  );
};

export default InboxLayout;
