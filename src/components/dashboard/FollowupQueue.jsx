import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiCheck, FiChevronRight, FiUser } from "react-icons/fi";
import { getFollowUpsApi } from "../../utils/api.utils.js";
import { userContext } from "../../context/userContext.js";
import { DEMO_FOLLOWUPS } from "../../data/demoData.js";
import {
  daysSince,
  recipientEmail,
  recipientIdentity,
  recipientLabel,
} from "../../utils/recipient.js";
import Avatar from "../common/Avatar.jsx";
import EmailText from "../common/EmailText.jsx";
import DashboardPanel from "./DashboardPanel.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import FollowUpRow from "../followups/FollowUpRow.jsx";
import { useDevDashboard } from "../../dev/dashboardFixtures.js";

const SkeletonRow = () => (
  <div className="flex flex-col gap-2 border-b border-line px-4 py-3">
    <Skeleton className="h-3 w-28" />
    <Skeleton className="h-2.5 w-40" />
    <div className="mt-1 flex gap-2">
      <Skeleton className="h-7 w-24" />
      <Skeleton className="h-7 w-28" />
    </div>
  </div>
);

// Phone skeleton: the same shape as PhoneLeadRow, so nothing jumps when rows load.
const PhoneSkeletonRow = () => (
  <li className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
    <Skeleton className="h-7 w-7 shrink-0 self-start rounded-md" />
    <div className="flex min-w-0 flex-1 flex-col gap-2 pt-0.5">
      <Skeleton className="h-3.5 w-32 max-w-full" />
      <Skeleton className="h-3 w-48 max-w-full" />
      <Skeleton className="h-2.5 w-40 max-w-full" />
    </div>
  </li>
);

// Rows shown on phones; the Follow-ups page has the full list.
const PHONE_LIMIT = 3;

const ageTone = (days) => (days >= 14 ? "text-bad" : days >= 10 ? "text-warn" : "text-ink-3");

// Phone row: one tap opens the follow-up form. They replied / Stop / Mark
// complete stay on the Follow-ups page, so the row has a single action.
const PhoneLeadRow = ({ lead, onOpen }) => {
  const { title, subtitle } = recipientIdentity(lead);
  const email = recipientEmail(lead);
  const days = daysSince(lead);
  return (
    <li className="border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={() => onOpen(lead)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-100 active:bg-paper"
      >
        {/* Top-aligned beside the name, like the Recent outreach rows. */}
        <span className="self-start">
          <Avatar name={title} size="sm" fallback={<FiUser size={13} aria-hidden="true" />} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-start justify-between gap-2">
            {/* Up to 2 lines, like Recent outreach: the company tells rows apart. */}
            <span
              dir="auto"
              className="line-clamp-2 min-w-0 text-[14px] font-medium leading-5 text-ink [overflow-wrap:anywhere]"
            >
              {title || "Unknown recipient"}
            </span>
            {days !== null && (
              <span className={`shrink-0 font-mono text-[12px] leading-5 tabular-nums ${ageTone(days)}`}>{days}d</span>
            )}
          </span>
          {subtitle && <span dir="auto" className="truncate text-[13px] text-ink-2">{subtitle}</span>}
          {email && (
            <span className="flex min-w-0 font-mono text-[11px] text-ink-3">
              <EmailText email={email} />
            </span>
          )}
        </span>
        <FiChevronRight size={16} className="shrink-0 text-ink-3" aria-hidden="true" />
      </button>
    </li>
  );
};

const FollowupQueue = ({ openFollowupModal, refreshKey, onReplied }) => {
  const navigate = useNavigate();
  const { accounts, demoMode } = useContext(userContext);
  const [fetchedLeads, setLeads] = useState([]);
  const [fetching, setIsLoading] = useState(false);
  // Dev-only ?dash=<state> fixtures (null otherwise).
  const dev = useDevDashboard();
  const leads = dev?.leads ?? fetchedLeads;
  const isLoading = dev?.loading ?? fetching;

  const fetchFollowUps = useCallback(async () => {
    if (demoMode) {
      setLeads(DEMO_FOLLOWUPS.filter((m) => m.status !== "Replied" && !m.isReplied).slice(0, 5));
      return;
    }
    if (!accounts?.length) return;
    setIsLoading(true);
    try {
      const data = await getFollowUpsApi(accounts[0]?.id, accounts[0]?.gmailAccountId);
      const all = data?.data?.data || [];
      setLeads(all.filter((m) => m.status !== "Replied" && !m.isReplied).slice(0, 5));
    } catch (error) {
      console.error("Error fetching follow-ups:", error);
    } finally {
      setIsLoading(false);
    }
  }, [accounts, demoMode]);

  const refresh = async () => {
    await Promise.all([fetchFollowUps(), onReplied?.()]);
  };

  const openCompose = (lead) =>
    openFollowupModal({
      threadId: lead.threadId,
      followUpId: lead.followUpId || lead.id,
      autoFollowUp: lead.auto,
      gmailUrl: lead.gmailUrl,
      isReplied: lead.isReplied,
      subject: lead.subject,
      email: recipientEmail(lead),
      name: recipientLabel(lead),
      messages: [
        {
          id: lead.messageId,
          type: "initial",
          direction: "outgoing",
          subject: lead.subject,
          htmlBody: lead.htmlBody || "",
          sentAt: lead.sentAt || new Date(),
        },
      ],
      status: "Pending",
    });

  useEffect(() => {
    const init = async () => {
      await fetchFollowUps();
    };
    init();
  }, [fetchFollowUps, refreshKey]);

  return (
    <DashboardPanel
      title="Needs a follow-up"
      meta={!isLoading && leads.length ? leads.length : null}
      // Counts the rows fetched (up to 5), and phones show 3: the Overview tile has the total.
      phoneMeta={false}
      onSeeAll={() => navigate("/followups")}
      bodyClassName="md:overflow-y-auto"
    >
      {isLoading && (
        <>
          <ul className="md:hidden">
            {Array.from({ length: PHONE_LIMIT }).map((_, i) => <PhoneSkeletonRow key={i} />)}
          </ul>
          <div className="max-md:hidden">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)}
          </div>
        </>
      )}

      {!isLoading && leads.length === 0 && (
        <EmptyState
          icon={FiCheck}
          title="Nothing to chase"
          description="Applications with no reply recorded after 7 days will appear here."
        />
      )}

      {!isLoading && leads.length > 0 && (
        <>
          <ul className="md:hidden">
            {leads.slice(0, PHONE_LIMIT).map((lead, i) => (
              <PhoneLeadRow key={lead.followUpId || lead.id || i} lead={lead} onOpen={openCompose} />
            ))}
          </ul>
          <div className="max-md:hidden">
            {leads.map((lead, i) => (
              <FollowUpRow
                key={lead.followUpId || lead.id || i}
                row={lead}
                compact
                openCompose={openCompose}
                handlegetFollowUpsApi={refresh}
              />
            ))}
          </div>
        </>
      )}
    </DashboardPanel>
  );
};

export default FollowupQueue;
