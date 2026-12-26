// Layout 2 "Glance": dense, iOS inset-grouped style. The five numbers become
// one sideways strip of small tiles (faded ends, like the filter chips), and
// each list is a section with its title and "See all" outside the card. Rows
// are one tap: a follow-up row opens the follow-up form; the other actions
// (They replied, Stop) live on the Follow-ups page.
import { useState } from "react";
import { FiChevronRight, FiRefreshCw, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { Postmark } from "../../components/common/Logo.jsx";
import { Select } from "../../components/common/Field.jsx";
import Avatar from "../../components/common/Avatar.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import OutreachTable from "../../components/common/OutreachTable.jsx";
import { formatCount } from "../../utils/recipient.js";
import {
  BANNER_TEXT, BANNER_TITLE, KPI, LEADS, OUTREACH, PHONE_LIMIT,
  ageTone, leadInfo, simulated, toFollowupMail,
} from "./shared.js";
import InstallButton from "./InstallButton.jsx";

const PERIODS = [["today", "Today"], ["7d", "Last 7 days"], ["30d", "Last 30 days"], ["quarter", "This quarter"], ["year", "This year"]];

const TILES = [
  ["Sent", KPI.totalSent, `${KPI.totalDrafts} draft template${KPI.totalDrafts === 1 ? "" : "s"}`],
  ["Replies", KPI.totalReplied, `${KPI.replyRate}% reply rate`],
  ["Link clicks", KPI.totalClicked, `${KPI.clickRate}% click rate`],
  ["Need follow-up", KPI.followupNeeded, `${KPI.uniqueFollowedUp} followed up`],
  ["Clicked, no reply", KPI.interestedLeads, `${Math.max(KPI.noResponse, 0)} no reply`],
];

const Section = ({ title, count, onSeeAll, children }) => (
  <section className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between px-1">
      <h2 className="text-[13.5px] font-semibold text-ink">
        {title}
        {count != null && <span className="ml-2 font-mono text-[11px] font-normal text-ink-3">{count}</span>}
      </h2>
      <button
        type="button"
        onClick={onSeeAll}
        className="-mr-2 flex h-11 items-center gap-0.5 px-2 text-[13px] font-medium text-stamp"
      >
        See all <FiChevronRight size={15} aria-hidden="true" />
      </button>
    </div>
    <div className="overflow-hidden rounded-xl border border-line bg-surface">{children}</div>
  </section>
);

const LeadRow = ({ lead, onOpen }) => {
  const { title, subtitle, email, days } = leadInfo(lead);
  return (
    <li className="border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={() => onOpen(lead)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-100 active:bg-paper"
      >
        <Avatar name={title} size="sm" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-baseline justify-between gap-2">
            <span dir="auto" className="truncate text-[14px] font-medium text-ink">{title}</span>
            {days !== null && <span className={`shrink-0 font-mono text-[12px] tabular-nums ${ageTone(days)}`}>{days}d</span>}
          </span>
          {subtitle && <span dir="auto" className="truncate text-[13px] text-ink-2">{subtitle}</span>}
          <span className="flex min-w-0 font-mono text-[11px] text-ink-3"><EmailText email={email} /></span>
        </span>
        <FiChevronRight size={16} className="shrink-0 text-ink-3" aria-hidden="true" />
      </button>
    </li>
  );
};

const Banner = ({ onDismiss }) => (
  <div className="relative flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
    <button
      type="button"
      onClick={onDismiss}
      aria-label="Dismiss"
      className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-md text-ink-3"
    >
      <FiX size={16} />
    </button>
    <div className="flex items-start gap-3 pr-8">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-stamp-tint">
        <Postmark size={20} className="text-stamp" />
      </span>
      <div className="min-w-0">
        <p className="text-[14px] font-semibold text-ink">{BANNER_TITLE}</p>
        <p className="mt-0.5 text-[13px] leading-relaxed text-ink-3">{BANNER_TEXT}</p>
      </div>
    </div>
    <InstallButton className="w-full justify-center" />
  </div>
);

const GlanceLayout = ({ openMail, openFollowup }) => {
  const navigate = useNavigate();
  const [banner, setBanner] = useState(true);
  const [period, setPeriod] = useState("7d");

  return (
    <div className="flex flex-col gap-5 pb-5">
      {banner && <Banner onDismiss={() => setBanner(false)} />}

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-[13.5px] font-semibold text-ink">Overview</h2>
          <div className="flex items-center gap-1">
            <Select aria-label="Period" value={period} onChange={(e) => setPeriod(e.target.value)} className="w-36">
              {PERIODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
            <button
              type="button"
              onClick={simulated}
              aria-label="Refresh"
              className="flex h-11 w-11 items-center justify-center rounded-md text-ink-2"
            >
              <FiRefreshCw size={16} />
            </button>
          </div>
        </div>
        {/* Runs to the page edges (cancels <main>'s px), fading at both ends. */}
        <div className="-mx-4 overflow-x-auto overscroll-x-contain px-4 [mask-image:linear-gradient(to_right,transparent,black_16px,black_calc(100%-16px),transparent)] [scrollbar-width:none]">
          <ul className="flex snap-x snap-mandatory gap-2 pb-1">
            {TILES.map(([label, value, note]) => (
              <li key={label} className="flex w-[132px] shrink-0 snap-start flex-col gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-3">
                <p className="label-caps truncate">{label}</p>
                <p className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">{formatCount(value)}</p>
                <p className="text-[12px] leading-snug text-ink-3">{note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Section title="Needs a follow-up" count={LEADS.length} onSeeAll={() => navigate("/followups")}>
        <ul>
          {LEADS.slice(0, PHONE_LIMIT).map((lead) => (
            <LeadRow key={lead.followUpId} lead={lead} onOpen={(l) => openFollowup(toFollowupMail(l))} />
          ))}
        </ul>
      </Section>

      <Section title="Recent outreach" onSeeAll={() => navigate("/send_mail")}>
        <OutreachTable recentOutreachPreview={OUTREACH.slice(0, PHONE_LIMIT)} setViewMail={openMail} />
      </Section>
    </div>
  );
};

export default GlanceLayout;
