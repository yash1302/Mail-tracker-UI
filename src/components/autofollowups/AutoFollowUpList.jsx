import { useContext, useState } from "react";
import {
  FiAlertCircle,
  FiCornerUpLeft,
  FiEdit3,
  FiExternalLink,
  FiPause,
  FiPlay,
  FiRefreshCw,
  FiRepeat,
  FiSearch,
  FiSlash,
  FiUser,
} from "react-icons/fi";
import { toast } from "react-toastify";
import Avatar from "../common/Avatar.jsx";
import Badge from "../common/Badge.jsx";
import Button from "../common/Button.jsx";
import EmailText from "../common/EmailText.jsx";
import EmptyState from "../common/EmptyState.jsx";
import Menu from "../common/Menu.jsx";
import PullToRefresh from "../common/PullToRefresh.jsx";
import ShowMore, { PAGE_SIZE } from "../common/ShowMore.jsx";
import Skeleton from "../common/Skeleton.jsx";
import { Input } from "../common/Field.jsx";
import AutoFollowUpModal from "./AutoFollowUpModal.jsx";
import useAutoFollowUpAction from "../../hooks/useAutoFollowUpAction.js";
import { userContext } from "../../context/userContext.js";
import { autoBadge, autoProgress, dayLabel, isUpcoming, timeLabel, whenLabel } from "../../utils/autoFollowUps.js";
import { formatCount, recipientEmail, recipientIdentity } from "../../utils/recipient.js";

const FILTERS = [
  ["upcoming", "Going out"],
  ["ended", "Ended"],
];

const isReplied = (auto) => auto?.status === "Stopped" && auto.stoppedReason === "REPLIED";

// Only a series that can still change opens: not one being sent this second, and
// not one a reply has ended.
const canOpen = (auto) => auto?.status !== "Sending" && !isReplied(auto);

const SkeletonRow = () => (
  <li className="flex items-center gap-3 border-b border-line px-4 py-3.5 last:border-b-0 md:px-5">
    <Skeleton className="h-8 w-20 max-md:hidden" />
    <Skeleton className="h-8 w-8 shrink-0 rounded-md" />
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <Skeleton className="h-3.5 w-40 max-w-full" />
      <Skeleton className="h-3 w-56 max-w-full" />
    </div>
  </li>
);

const actionsFor = (item, run, onEdit) => {
  const { status } = item.auto;
  const gmail = item.gmailUrl && {
    key: "gmail",
    label: "Open in Gmail",
    icon: FiExternalLink,
    onSelect: () => window.open(item.gmailUrl, "_blank", "noopener"),
  };
  if (status === "Sending" || isReplied(item.auto)) return [gmail].filter(Boolean);
  if (!isUpcoming(item.auto)) {
    return [{ key: "again", label: "Turn on again", icon: FiRepeat, onSelect: onEdit }, gmail].filter(Boolean);
  }
  return [
    status !== "Active" && {
      key: "resume",
      label: "Resume",
      icon: FiPlay,
      onSelect: () => run("resume"),
    },
    { key: "replied", label: "They replied", icon: FiCornerUpLeft, onSelect: () => run("replied") },
    { key: "edit", label: "Edit", icon: FiEdit3, onSelect: onEdit },
    status === "Active" && { key: "pause", label: "Pause", icon: FiPause, onSelect: () => run("pause") },
    { key: "stop", label: "Stop", icon: FiSlash, onSelect: () => run("stop") },
    gmail,
  ].filter(Boolean);
};

const Row = ({ item, onOpen, onChanged }) => {
  const { acting, run } = useAutoFollowUpAction(item.followUpId, onChanged);
  const { auto } = item;
  const email = recipientEmail(item);
  const { title, subtitle } = recipientIdentity(item);
  const label = title || "Unknown recipient";
  const badge = autoBadge(auto);
  const actions = actionsFor(item, run, () => onOpen(item));
  // Desktop shows the first two as buttons and keeps the rest in •••.
  const buttons = actions.filter((a) => ["resume", "replied", "edit", "again"].includes(a.key)).slice(0, 2);
  const menu = actions.filter((a) => !buttons.includes(a));
  const opens = canOpen(auto);
  const active = auto.status === "Active";
  const Main = opens ? "button" : "div";

  return (
    <li
      aria-busy={!!acting || undefined}
      className={`flex items-center border-b border-line transition-colors last:border-b-0 md:px-5 md:hover:bg-paper has-[>button:first-child:active]:bg-paper ${
        acting ? "opacity-60" : ""
      }`}
    >
      <Main
        {...(opens && { type: "button", onClick: () => onOpen(item), disabled: !!acting })}
        className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 pr-2 text-left md:gap-4 md:py-3.5 md:pl-0 md:pr-4"
      >
        {/* Desktop: when it goes out leads the row, as the age does in the queue. */}
        <span className="w-24 shrink-0 max-md:hidden">
          {active ? (
            <>
              <span className="block text-[13.5px] font-medium text-ink">{dayLabel(auto.nextSendAt)}</span>
              <span className="mt-0.5 block font-mono text-[11px] text-ink-3">{timeLabel(auto.nextSendAt)}</span>
            </>
          ) : (
            <Badge tone={badge.tone}>{badge.label}</Badge>
          )}
        </span>
        <span className="self-start md:self-center">
          <Avatar name={title} fallback={<FiUser size={14} aria-hidden="true" />} className="max-md:h-7 max-md:w-7" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-start justify-between gap-2">
            <span
              dir="auto"
              title={label}
              className="line-clamp-2 min-w-0 text-[14px] font-medium leading-5 text-ink [overflow-wrap:anywhere] md:block md:truncate md:text-[13.5px]"
            >
              {label}
            </span>
            {!active && (
              <Badge tone={badge.tone} className="shrink-0 md:hidden">
                {badge.label}
              </Badge>
            )}
          </span>
          {subtitle && (
            <span dir="auto" title={subtitle} className="truncate text-[13px] text-ink-2">
              {subtitle}
            </span>
          )}
          <span className="text-[12.5px] text-ink-2 md:hidden">
            {autoProgress(auto)}
            {active && " · "}
            {active && <span className="whitespace-nowrap">{whenLabel(auto.nextSendAt)}</span>}
          </span>
          <span className="flex min-w-0 gap-1.5 font-mono text-[11px] text-ink-3">
            <span className="shrink-0 max-md:hidden">{autoProgress(auto)}</span>
            {email && (
              <>
                <span className="max-md:hidden">·</span>
                <EmailText email={email} />
              </>
            )}
          </span>
          {auto.status === "Failed" && auto.lastError && (
            <span className="mt-0.5 flex items-start gap-1 text-[12px] text-bad">
              <FiAlertCircle size={11} className="mt-[3px] shrink-0" aria-hidden="true" />
              <span className="line-clamp-2 [overflow-wrap:anywhere]">{auto.lastError}</span>
            </span>
          )}
        </span>
      </Main>

      {buttons.length > 0 && (
        <div className="flex shrink-0 items-center gap-1.5 max-md:hidden">
          {buttons.map(({ key, label: text, icon, onSelect }) => (
            <Button key={key} size="sm" icon={icon} loading={acting === key} disabled={!!acting} onClick={onSelect}>
              {text}
            </Button>
          ))}
        </div>
      )}
      {menu.length > 0 && (
        <span className="ml-1.5 shrink-0 max-md:hidden">
          <Menu label={`More actions for ${label}`} disabled={!!acting} items={menu} />
        </span>
      )}
      {actions.length > 0 && (
        <span className="flex w-12 shrink-0 items-start justify-center self-stretch pt-2.5 md:hidden">
          <Menu
            label={`Actions for ${label}`}
            disabled={!!acting}
            triggerClassName="relative before:absolute before:-inset-[5px] before:content-['']"
            items={actions.filter((a) => a.key !== "edit")}
          />
        </span>
      )}
    </li>
  );
};

// Failed ones first: they need the user. The rest keep the server's order (what
// goes out next, then the paused ones).
const byUrgency = (a, b) => (b.auto.status === "Failed") - (a.auto.status === "Failed");

const AutoFollowUpList = ({ items, status, error, onRefresh }) => {
  const { demoMode } = useContext(userContext);
  const [filter, setFilter] = useState("upcoming");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [open, setOpen] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const groups = {
    upcoming: items.filter((x) => isUpcoming(x.auto)).sort(byUrgency),
    ended: items.filter((x) => !isUpcoming(x.auto)),
  };
  const q = search.trim().toLowerCase();
  const visible = groups[filter].filter(
    (x) => recipientEmail(x).toLowerCase().includes(q) || (x.subject || "").toLowerCase().includes(q),
  );
  const loading = status === "loading";

  const refresh = async () => {
    if (demoMode) {
      toast.info("Demo mode — data is simulated.");
      return;
    }
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  };

  const renderBody = () => {
    if (loading) return <ul>{Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)}</ul>;
    if (status === "error") {
      return (
        <EmptyState
          icon={FiAlertCircle}
          title="Couldn't load automatic follow-ups"
          description={error}
          action={
            <Button icon={FiRefreshCw} onClick={refresh} loading={refreshing}>
              Try again
            </Button>
          }
        />
      );
    }
    if (!visible.length) {
      if (q) {
        return (
          <EmptyState
            icon={FiSearch}
            title="No matches"
            description={`Nothing in this view matches "${search}".`}
            action={<Button onClick={() => setSearch("")}>Clear search</Button>}
          />
        );
      }
      return (
        <EmptyState
          icon={FiRepeat}
          title={filter === "upcoming" ? "Nothing going out" : "None have ended yet"}
          description={
            filter === "upcoming"
              ? "Turn on Automatic follow-ups when you write an email, or open a sent email to set them up."
              : "Series that sent every follow-up, or stopped, show here."
          }
        />
      );
    }
    return (
      <div className={refreshing ? "pointer-events-none opacity-50" : ""}>
        <ul>
          {visible.slice(0, limit).map((item) => (
            <Row key={item.followUpId} item={item} onOpen={setOpen} onChanged={onRefresh} />
          ))}
        </ul>
        <ShowMore shown={limit} total={visible.length} onMore={() => setLimit((n) => n + PAGE_SIZE)} />
      </div>
    );
  };

  return (
    <>
      <p className="-mb-3 text-[13px] leading-relaxed text-ink-2 md:-mb-2">
        These stop when a reply is recorded. If someone replied and you didn&apos;t open it with the
        add-on, choose They replied.
      </p>
      <section className="md:rounded-lg md:border md:border-line md:bg-surface">
        <div className="flex items-center justify-between gap-3 border-line max-md:sticky max-md:-top-5 max-md:z-10 max-md:-mx-4 max-md:flex-col max-md:items-stretch max-md:gap-2.5 max-md:border-b max-md:bg-paper max-md:px-4 max-md:pb-3 max-md:pt-2 md:border-b md:px-5 md:py-3">
          <div
            role="tablist"
            aria-label="Filter automatic follow-ups"
            className="grid grid-cols-2 gap-0.5 rounded-lg bg-paper-2 p-0.5 md:flex md:rounded-md md:border md:border-line md:bg-paper"
          >
            {FILTERS.map(([key, text]) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(key);
                    setLimit(PAGE_SIZE);
                  }}
                  className={`flex h-11 flex-col items-center justify-center rounded-md text-[12px] leading-tight transition-colors md:h-7 md:flex-row md:gap-1.5 md:rounded md:px-2.5 md:text-[12.5px] ${
                    active
                      ? "bg-surface font-medium text-ink shadow-[0_0_0_1px_var(--color-line)]"
                      : "text-ink-3 hover:text-ink"
                  }`}
                >
                  {text}
                  {status === "ready" && (
                    <span className="font-mono text-[11px] text-ink-3">{formatCount(groups[key].length)}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 md:gap-2">
            <div className="relative min-w-0 flex-1 md:w-60 md:flex-none">
              <FiSearch
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3"
              />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setLimit(PAGE_SIZE);
                }}
                placeholder="Search email or subject"
                aria-label="Search automatic follow-ups"
                enterKeyHint="search"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                disabled={loading}
                className="pl-8 max-md:h-11!"
              />
            </div>
            <button
              type="button"
              aria-label={refreshing ? "Refreshing" : "Refresh"}
              disabled={loading || refreshing}
              onClick={refresh}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-2 active:bg-paper-2 disabled:opacity-50 md:hidden"
            >
              <FiRefreshCw size={16} className={refreshing ? "animate-spin motion-reduce:animate-none" : ""} />
            </button>
            <Button
              icon={FiRefreshCw}
              loading={refreshing}
              disabled={loading}
              onClick={refresh}
              className="max-md:hidden"
            >
              {refreshing ? "Refreshing" : "Refresh"}
            </Button>
          </div>
        </div>

        <div className="max-md:mt-3 max-md:overflow-hidden max-md:rounded-xl max-md:border max-md:border-line max-md:bg-surface">
          {renderBody()}
        </div>
      </section>

      <PullToRefresh onRefresh={refresh} disabled={loading || refreshing || !!open} />

      {open && (
        <AutoFollowUpModal
          item={open}
          onClose={() => setOpen(null)}
          onSaved={() => {
            setOpen(null);
            onRefresh();
          }}
        />
      )}
    </>
  );
};

export default AutoFollowUpList;
