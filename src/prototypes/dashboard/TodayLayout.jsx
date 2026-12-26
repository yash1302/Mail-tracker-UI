// Layout 3 "To do first": the screen opens on the job, not the numbers.
// "Needs a follow-up" comes first, each row with its own Follow up button in
// thumb reach and a ••• for the rest; the numbers shrink to one summary row of
// three that unfolds to all five. The add-on banner becomes a one-line row that
// opens a bottom sheet (a short choice, so a sheet, not a full screen).
import { useEffect, useState } from "react";
import { FiCheck, FiChevronDown, FiChevronRight, FiCornerUpLeft, FiPause, FiSend } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { Postmark } from "../../components/common/Logo.jsx";
import { Select } from "../../components/common/Field.jsx";
import Button from "../../components/common/Button.jsx";
import Menu from "../../components/common/Menu.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import OutreachTable from "../../components/common/OutreachTable.jsx";
import { formatCount } from "../../utils/recipient.js";
import {
  BANNER_TEXT, BANNER_TITLE, KPI, LEADS, OUTREACH, PHONE_LIMIT,
  ageTone, leadInfo, simulated, toFollowupMail,
} from "./shared.js";
import InstallButton from "./InstallButton.jsx";

const PERIODS = [["today", "Today"], ["7d", "Last 7 days"], ["30d", "Last 30 days"], ["quarter", "This quarter"], ["year", "This year"]];

const SeeAll = ({ children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex h-11 w-full items-center justify-between border-t border-line px-4 text-[13px] font-medium text-ink-2 transition-colors duration-100 active:bg-paper"
  >
    {children}
    <FiChevronRight size={15} className="text-ink-3" aria-hidden="true" />
  </button>
);

const LeadRow = ({ lead, onFollowUp }) => {
  const { title, subtitle, email, days } = leadInfo(lead);
  return (
    <li className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline gap-2">
          <span dir="auto" className="truncate text-[14px] font-medium text-ink">{title}</span>
          {days !== null && <span className={`shrink-0 font-mono text-[12px] tabular-nums ${ageTone(days)}`}>{days}d</span>}
        </p>
        {subtitle && <p dir="auto" className="truncate text-[13px] text-ink-2">{subtitle}</p>}
        <p className="flex min-w-0 font-mono text-[11px] text-ink-3"><EmailText email={email} /></p>
      </div>
      <Button variant="primary" icon={FiSend} onClick={() => onFollowUp(lead)} aria-label={`Follow up with ${title}`}>
        Follow up
      </Button>
      <Menu
        label={`More actions for ${title}`}
        items={[
          { label: "They replied", icon: FiCornerUpLeft, onSelect: simulated },
          { label: "Stop following up", icon: FiPause, onSelect: simulated },
          { label: "Mark complete", icon: FiCheck, onSelect: simulated },
        ]}
      />
    </li>
  );
};

const Stat = ({ label, value, note }) => (
  <div className="flex min-w-0 flex-col gap-1 bg-surface px-3 py-3">
    <p className="label-caps truncate">{label}</p>
    <p className="text-[22px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">{formatCount(value)}</p>
    <p className="text-[11.5px] leading-snug text-ink-3">{note}</p>
  </div>
);

const AddonSheet = ({ onClose, onDismiss }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true" aria-label={BANNER_TITLE}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/40" />
      <div className="relative w-full animate-rise rounded-t-2xl bg-surface px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-2">
        <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-line-strong" aria-hidden="true" />
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-stamp-tint">
          <Postmark size={24} className="text-stamp" />
        </span>
        <p className="mt-3 text-[17px] font-semibold text-ink">{BANNER_TITLE}</p>
        <p className="mt-1 text-[14px] leading-relaxed text-ink-2">{BANNER_TEXT}</p>
        <div className="mt-5 flex flex-col gap-2">
          <InstallButton size="lg" className="w-full justify-center" />
          <Button variant="ghost" size="lg" className="w-full justify-center" onClick={onDismiss}>Not now</Button>
        </div>
      </div>
    </div>
  );
};

const TodayLayout = ({ openMail, openFollowup }) => {
  const navigate = useNavigate();
  const [banner, setBanner] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [allStats, setAllStats] = useState(false);
  const [period, setPeriod] = useState("7d");

  return (
    <div className="flex flex-col gap-5 pb-5">
      {banner && (
        <button
          type="button"
          onClick={() => setSheet(true)}
          className="flex min-h-11 items-center gap-3 rounded-xl border border-line border-l-[3px] border-l-stamp bg-surface px-3.5 py-2.5 text-left transition-colors duration-100 active:bg-paper"
        >
          <Postmark size={20} className="shrink-0 text-stamp" />
          <span className="min-w-0 flex-1">
            <span className="block text-[13.5px] font-semibold text-ink">Record replies from Gmail</span>
            <span className="block text-[12.5px] text-ink-3">Install the add-on</span>
          </span>
          <FiChevronRight size={16} className="shrink-0 text-ink-3" aria-hidden="true" />
        </button>
      )}

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <header className="px-4 pb-1 pt-3.5">
          <p className="label-caps">To do</p>
          <h2 className="mt-1 text-[17px] font-semibold text-ink">
            {formatCount(LEADS.length)} {LEADS.length === 1 ? "application needs" : "applications need"} a follow-up
          </h2>
        </header>
        <ul>
          {LEADS.slice(0, PHONE_LIMIT).map((lead) => (
            <LeadRow key={lead.followUpId} lead={lead} onFollowUp={(l) => openFollowup(toFollowupMail(l))} />
          ))}
        </ul>
        {LEADS.length > PHONE_LIMIT && (
          <SeeAll onClick={() => navigate("/followups")}>See all {LEADS.length} follow-ups</SeeAll>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-[13.5px] font-semibold text-ink">Overview</h2>
          <Select aria-label="Period" value={period} onChange={(e) => setPeriod(e.target.value)} className="w-36">
            {PERIODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </div>
        <div className="overflow-hidden rounded-xl border border-line bg-line">
          <div className="grid grid-cols-3 gap-px">
            <Stat label="Sent" value={KPI.totalSent} note={`${KPI.totalDrafts} template${KPI.totalDrafts === 1 ? "" : "s"}`} />
            <Stat label="Replies" value={KPI.totalReplied} note={`${KPI.replyRate}% rate`} />
            <Stat label="Clicks" value={KPI.totalClicked} note={`${KPI.clickRate}% rate`} />
            {allStats && (
              <>
                <Stat label="Need follow-up" value={KPI.followupNeeded} note={`${KPI.uniqueFollowedUp} done`} />
                <Stat label="Clicked, no reply" value={KPI.interestedLeads} note={`${Math.max(KPI.noResponse, 0)} no reply`} />
                <div className="bg-surface" />
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => setAllStats((v) => !v)}
            aria-expanded={allStats}
            className="mt-px flex h-11 w-full items-center justify-center gap-1 bg-surface text-[13px] font-medium text-ink-2 transition-colors duration-100 active:bg-paper"
          >
            {allStats ? "Fewer numbers" : "All numbers"}
            <FiChevronDown size={15} className={`transition-transform duration-200 ${allStats ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="px-1 text-[13.5px] font-semibold text-ink">Recent outreach</h2>
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <OutreachTable recentOutreachPreview={OUTREACH.slice(0, PHONE_LIMIT)} setViewMail={openMail} />
          <SeeAll onClick={() => navigate("/send_mail")}>See all in Send</SeeAll>
        </div>
      </section>

      {sheet && (
        <AddonSheet
          onClose={() => setSheet(false)}
          onDismiss={() => {
            setSheet(false);
            setBanner(false);
          }}
        />
      )}
    </div>
  );
};

export default TodayLayout;
