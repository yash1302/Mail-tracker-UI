// Layout 2, "Swipe": axis = interaction model, native mail-app gestures. Rows
// run edge to edge; swipe a row left for They replied / Stop; tap a row for a
// bottom sheet with the whole lead and every action, Follow up first.
import { useEffect, useRef, useState } from "react";
import { FiCheck, FiCornerUpLeft, FiPause, FiSearch, FiSend, FiUser } from "react-icons/fi";
import Avatar from "../../components/common/Avatar.jsx";
import Badge from "../../components/common/Badge.jsx";
import Button from "../../components/common/Button.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import useBackClose from "../../hooks/useBackClose.js";
import { daysSince, formatCount, fullDate, recipientEmail, recipientIdentity } from "../../utils/recipient.js";
import { FOLLOWUP_THRESHOLD_DAYS, actionsFor, ageTone, idOf, matches, stateLabel, useProtoQueue } from "./shared.js";

const CHIPS = [
  ["Pending", "Pending"],
  ["Stopped", "Stopped"],
  ["Completed", "Completed"],
  ["All", "All"],
];

const ACTION_W = 80; // each revealed swipe action
const EASE = "transform 220ms cubic-bezier(0.23, 1, 0.32, 1)";

// A row that tracks the finger 1:1 and snaps open (two actions) or closed.
const SwipeRow = ({ row, open, setOpen, onTap, act }) => {
  const { title, subtitle, via } = recipientIdentity(row);
  const email = recipientEmail(row);
  const days = daysSince(row);
  const state = stateLabel(row);
  const swipe = row.status === "Pending" ? [["replied", "Replied", "bg-ok"], ["snooze", "Stop", "bg-ink-2"]] : [];
  const width = swipe.length * ACTION_W;
  const ref = useRef(null);
  const drag = useRef(null);

  useEffect(() => {
    if (!ref.current || drag.current?.moving) return;
    ref.current.style.transition = EASE;
    ref.current.style.transform = `translateX(${open ? -width : 0}px)`;
  }, [open, width]);

  const onDown = (e) => {
    if (!width) return;
    drag.current = { x: e.clientX, y: e.clientY, base: open ? -width : 0, moving: false, dx: 0 };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moving) {
      if (Math.abs(e.clientY - d.y) > 8) return void (drag.current = null); // vertical: let the page scroll
      if (Math.abs(dx) < 8) return;
      d.moving = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      ref.current.style.transition = "none";
    }
    // Rubber-band past the open position.
    let x = d.base + dx;
    if (x < -width) x = -width + (x + width) / 3;
    if (x > 0) x = x / 3;
    d.dx = dx;
    ref.current.style.transform = `translateX(${x}px)`;
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moving) return;
    d.moving = false;
    const shouldOpen = d.base + d.dx < -width / 2;
    ref.current.style.transition = EASE;
    ref.current.style.transform = `translateX(${shouldOpen ? -width : 0}px)`;
    setOpen(shouldOpen ? idOf(row) : null);
    // Swallow the click that follows a drag.
    ref.current.dataset.dragged = "1";
    setTimeout(() => ref.current && delete ref.current.dataset.dragged, 0);
  };

  return (
    <li className="relative overflow-hidden border-b border-line last:border-b-0">
      {width > 0 && (
        <div className="absolute inset-y-0 right-0 flex" aria-hidden={!open}>
          {swipe.map(([key, label, bg]) => (
            <button
              key={key}
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={() => {
                setOpen(null);
                act(row, key);
              }}
              className={`flex w-20 flex-col items-center justify-center gap-1 text-[12px] font-medium text-white ${bg} active:opacity-80`}
            >
              {key === "replied" ? <FiCornerUpLeft size={16} /> : <FiPause size={16} />}
              {label}
            </button>
          ))}
        </div>
      )}
      <button
        ref={ref}
        type="button"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClick={(e) => {
          if (e.currentTarget.dataset.dragged) return;
          if (open) setOpen(null);
          else onTap(row);
        }}
        style={{ touchAction: "pan-y" }}
        className={`relative flex w-full items-center gap-3 bg-surface px-4 py-3 text-left active:bg-paper ${
          row.status === "Completed" ? "text-ink-3" : ""
        }`}
      >
        <span className="self-start">
          <Avatar name={title} size="md" fallback={<FiUser size={14} aria-hidden="true" />} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-baseline justify-between gap-2">
            <span dir="auto" className="line-clamp-2 min-w-0 text-[15px] font-semibold leading-5 text-ink [overflow-wrap:anywhere]">
              {title || "Unknown recipient"}
            </span>
            {days !== null && (
              <span className={`shrink-0 font-mono text-[12px] tabular-nums ${ageTone(days)}`}>{days}d</span>
            )}
          </span>
          {subtitle && <span dir="auto" className="truncate text-[14px] text-ink-2">{subtitle}</span>}
          <span className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-ink-3">
            {email && <EmailText email={email} />}
            {via && <span className="shrink-0">· {via}</span>}
          </span>
          {state && <Badge tone={row.status === "Completed" ? "ok" : "neutral"} className="mt-1 self-start">{state}</Badge>}
        </span>
      </button>
    </li>
  );
};

const ICONS = { replied: FiCornerUpLeft, snooze: FiPause, complete: FiCheck };

const LeadSheet = ({ row, onClose, onFollowUp, onThread, act }) => {
  useBackClose(1, onClose);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  const { title, subtitle, via } = recipientIdentity(row);
  const email = recipientEmail(row);
  const days = daysSince(row);
  const sent = fullDate(row.sentAt);
  return (
    <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/40" />
      <div className="relative w-full animate-rise rounded-t-2xl bg-surface px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-2">
        <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-line-strong" aria-hidden="true" />
        <p dir="auto" className="text-[17px] font-semibold leading-6 text-ink [overflow-wrap:anywhere]">{title}</p>
        {subtitle && <p dir="auto" className="mt-0.5 text-[14px] leading-snug text-ink-2">{subtitle}</p>}
        <p className="mt-2 flex min-w-0 font-mono text-[12px] text-ink-3">
          <EmailText email={email} />
        </p>
        <p className="mt-1 text-[12.5px] text-ink-3">
          {[sent && `Sent ${sent}`, days !== null && `${days} days ago`, via && `via ${via}`, Number.isFinite(row.opens) && `${formatCount(row.opens)} opens`]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="mt-5 flex flex-col gap-2">
          {row.status === "Pending" ? (
            <Button variant="primary" size="lg" icon={FiSend} className="w-full justify-center" onClick={onFollowUp}>
              Follow up
            </Button>
          ) : (
            <Button size="lg" className="w-full justify-center" onClick={onThread}>
              Open conversation
            </Button>
          )}
          {actionsFor(row).map(([key, label]) => (
            <Button
              key={key}
              size="lg"
              icon={ICONS[key]}
              className="w-full justify-center"
              onClick={() => {
                onClose();
                act(row, key);
              }}
            >
              {label}
            </Button>
          ))}
          <Button variant="ghost" size="lg" className="w-full justify-center" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

const SwipeLayout = ({ openFollowup, openThread }) => {
  const { rows, counts, act } = useProtoQueue();
  const [filter, setFilter] = useState("Pending");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);
  const [sheet, setSheet] = useState(null);
  const visible = rows.filter((r) => matches(r, filter, search));

  return (
    <div className="-mx-4 flex flex-col pb-5">
      <div className="px-4">
        <p className="text-[28px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
          {formatCount(counts.Pending)}
          <span className="ml-2 text-[15px] font-normal tracking-normal text-ink-2">waiting for a reply</span>
        </p>
        <p className="mt-1.5 text-[13px] text-ink-3">
          Sent {FOLLOWUP_THRESHOLD_DAYS}+ days ago, no reply recorded. Swipe a row left for quick actions.
        </p>
        <div className="relative mt-4">
          <FiSearch size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search"
            aria-label="Search follow-ups"
            enterKeyHint="search"
            type="search"
            className="h-11 w-full rounded-full border-0 bg-paper-2 pl-9 pr-4 text-[16px] text-ink outline-none placeholder:text-ink-3 focus:ring-2 focus:ring-line-strong"
          />
        </div>
      </div>

      {/* Chips run to the screen edge with faded ends, like the Scheduled filter. */}
      <div
        role="tablist"
        aria-label="Filter follow-ups"
        className="mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [mask-image:linear-gradient(to_right,transparent,black_16px,black_calc(100%-16px),transparent)]"
      >
        {CHIPS.map(([key, label]) => {
          const active = filter === key;
          return (
            <button
              key={key}
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFilter(key);
                setOpenId(null);
              }}
              className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] transition-colors duration-100 ${
                active ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink-2 active:bg-paper-2"
              }`}
            >
              {label}
              <span className={`font-mono text-[11px] tabular-nums ${active ? "text-white/70" : "text-ink-3"}`}>
                {formatCount(counts[key])}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 border-y border-line bg-surface">
        {visible.length ? (
          <ul>
            {visible.map((row) => (
              <SwipeRow
                key={idOf(row)}
                row={row}
                open={openId === idOf(row)}
                setOpen={setOpenId}
                onTap={setSheet}
                act={act}
              />
            ))}
          </ul>
        ) : search ? (
          <EmptyState icon={FiSearch} title="No matches" description={`Nothing in this view matches "${search}".`} />
        ) : (
          <EmptyState icon={FiCheck} title="Nothing to chase" description="No follow-ups in this view right now." />
        )}
      </div>

      {sheet && (
        <LeadSheet
          row={sheet}
          act={act}
          onClose={() => setSheet(null)}
          onFollowUp={() => {
            const r = sheet;
            setSheet(null);
            openFollowup(r);
          }}
          onThread={() => {
            const r = sheet;
            setSheet(null);
            openThread(r);
          }}
        />
      )}
    </div>
  );
};

export default SwipeLayout;
