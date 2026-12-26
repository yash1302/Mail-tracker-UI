// Layout 3, "Focus": axis = task-first triage. The oldest pending lead
// fills a card with big thumb-reach buttons; acting on it brings up the next.
// The rest of the queue is a short "Up next" list, and stopped or completed
// leads fold away at the bottom.
import { useState } from "react";
import { FiCheck, FiChevronDown, FiChevronRight, FiCornerUpLeft, FiPause, FiPlay, FiSend, FiUser } from "react-icons/fi";
import Avatar from "../../components/common/Avatar.jsx";
import Button from "../../components/common/Button.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import { daysSince, formatCount, fullDate, recipientEmail, recipientIdentity } from "../../utils/recipient.js";
import { FOLLOWUP_THRESHOLD_DAYS, ageTone, idOf, stateLabel, useProtoQueue } from "./shared.js";

const UP_NEXT = 3;

const FocusCard = ({ row, waiting, progress, onFollowUp, act, onSkip }) => {
  const { title, subtitle, via } = recipientIdentity(row);
  const email = recipientEmail(row);
  const days = daysSince(row);
  const sent = fullDate(row.sentAt);
  return (
    <section key={idOf(row)} className="animate-rise overflow-hidden rounded-xl border border-line bg-surface">
      <div className="h-1 bg-paper-2" aria-hidden="true">
        <div className="h-full origin-left bg-stamp transition-transform duration-200 ease-out" style={{ transform: `scaleX(${progress})` }} />
      </div>
      <div className="px-4 pb-4 pt-3.5">
        <div className="flex items-center justify-between">
          <p className="label-caps">
            1 of {formatCount(waiting)} · oldest first
          </p>
          {days !== null && (
            <span className={`font-mono text-[13px] tabular-nums ${ageTone(days)}`}>{days}d</span>
          )}
        </div>
        <div className="mt-3 flex items-start gap-3">
          <Avatar name={title} size="lg" fallback={<FiUser size={16} aria-hidden="true" />} />
          <div className="min-w-0 flex-1">
            <p dir="auto" className="text-[18px] font-semibold leading-6 text-ink [overflow-wrap:anywhere]">{title}</p>
            {subtitle && <p dir="auto" className="mt-0.5 line-clamp-2 text-[14px] leading-snug text-ink-2">{subtitle}</p>}
          </div>
        </div>
        <p className="mt-3 flex min-w-0 font-mono text-[12px] text-ink-3">
          <EmailText email={email} />
        </p>
        <p className="mt-1 text-[12.5px] text-ink-3">
          {[sent && `Sent ${sent}`, via && `via ${via}`, Number.isFinite(row.opens) && `${formatCount(row.opens)} opens`]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Button variant="primary" size="lg" icon={FiSend} className="w-full justify-center" onClick={() => onFollowUp(row)}>
            Follow up
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button size="lg" icon={FiCornerUpLeft} className="justify-center px-2" onClick={() => act(row, "replied")}>
              They replied
            </Button>
            <Button size="lg" icon={FiPause} className="justify-center px-2" onClick={() => act(row, "snooze")}>
              Stop
            </Button>
          </div>
          <div className="flex justify-between">
            <button type="button" onClick={() => act(row, "complete")} className="h-11 px-1 text-[13px] text-ink-2 active:text-ink">
              Mark complete
            </button>
            <button type="button" onClick={onSkip} className="flex h-11 items-center gap-1 px-1 text-[13px] font-medium text-stamp active:text-stamp-dark">
              Skip for now <FiChevronRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

const SmallRow = ({ row, onTap, trailing }) => {
  const { title, subtitle } = recipientIdentity(row);
  const days = daysSince(row);
  const state = stateLabel(row);
  return (
    <li className="flex items-center border-b border-line last:border-b-0">
      <button type="button" onClick={() => onTap(row)} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left active:bg-paper">
        <Avatar name={title} size="sm" fallback={<FiUser size={13} aria-hidden="true" />} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span dir="auto" className="truncate text-[14px] font-medium text-ink">{title}</span>
          <span dir="auto" className="truncate text-[12.5px] text-ink-3">{state || subtitle}</span>
        </span>
        {days !== null && <span className={`shrink-0 font-mono text-[12px] tabular-nums ${ageTone(days)}`}>{days}d</span>}
      </button>
      {trailing}
    </li>
  );
};

const TriageLayout = ({ openFollowup, openThread }) => {
  const { rows, counts, act } = useProtoQueue();
  const [skipped, setSkipped] = useState([]);
  const [showDone, setShowDone] = useState(false);
  const pending = rows.filter((r) => r.status === "Pending");
  // Skipped leads go to the back of the queue.
  const queue = [...pending.filter((r) => !skipped.includes(idOf(r))), ...pending.filter((r) => skipped.includes(idOf(r)))];
  const done = rows.filter((r) => r.status !== "Pending");
  const current = queue[0];
  // The bar shows how much of the queue was worked through since the page opened.
  const [startPending] = useState(counts.Pending);
  const progress = startPending ? Math.max(0, startPending - counts.Pending) / startPending : 0;

  const bringToFront = (row) => {
    // Every other lead moves behind it, in its current order.
    setSkipped(queue.filter((r) => r !== row).map(idOf));
    document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col gap-5 pb-5">
      <p className="text-[13px] leading-relaxed text-ink-3">
        {formatCount(counts.Pending)} applications sent {FOLLOWUP_THRESHOLD_DAYS}+ days ago with no reply recorded.
      </p>

      {current ? (
        <FocusCard
          row={current}
          waiting={queue.length}
          progress={progress}
          act={act}
          onFollowUp={openFollowup}
          onSkip={() => setSkipped((s) => [...s.filter((id) => id !== idOf(current)), idOf(current)])}
        />
      ) : (
        <section className="rounded-xl border border-line bg-surface">
          <EmptyState icon={FiCheck} title="All caught up" description="Nothing is waiting for a follow-up right now." />
        </section>
      )}

      {queue.length > 1 && (
        <section>
          <div className="mb-2 flex items-baseline justify-between px-1">
            <h2 className="text-[15px] font-semibold text-ink">Up next</h2>
            <span className="font-mono text-[12px] text-ink-3">{formatCount(queue.length - 1)}</span>
          </div>
          <ul className="overflow-hidden rounded-xl border border-line bg-surface">
            {queue.slice(1, 1 + UP_NEXT).map((row) => (
              <SmallRow key={idOf(row)} row={row} onTap={bringToFront} />
            ))}
          </ul>
          {queue.length - 1 > UP_NEXT && (
            <p className="mt-2 px-1 text-[12.5px] text-ink-3">
              and {formatCount(queue.length - 1 - UP_NEXT)} more after these
            </p>
          )}
        </section>
      )}

      {done.length > 0 && (
        <section>
          <button
            type="button"
            aria-expanded={showDone}
            onClick={() => setShowDone((v) => !v)}
            className="flex h-11 w-full items-center justify-between rounded-xl border border-line bg-surface px-4 text-left active:bg-paper"
          >
            <span className="text-[14px] font-medium text-ink">
              Stopped and completed <span className="font-mono text-[12px] font-normal text-ink-3">{formatCount(done.length)}</span>
            </span>
            <FiChevronDown size={16} className={`text-ink-3 transition-transform duration-200 ${showDone ? "rotate-180" : ""}`} />
          </button>
          {showDone && (
            <ul className="mt-2 animate-rise overflow-hidden rounded-xl border border-line bg-surface">
              {done.map((row) => (
                <SmallRow
                  key={idOf(row)}
                  row={row}
                  onTap={openThread}
                  trailing={
                    row.status === "Stopped" && (
                      <button
                        type="button"
                        onClick={() => act(row, "resume")}
                        className="mr-2 flex h-11 shrink-0 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium text-ink-2 active:bg-paper-2"
                      >
                        <FiPlay size={13} /> Resume
                      </button>
                    )
                  }
                />
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
};

export default TriageLayout;
