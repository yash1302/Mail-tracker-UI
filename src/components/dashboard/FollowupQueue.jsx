import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowRight, FiCheck, FiCornerUpLeft, FiSend } from "react-icons/fi";
import { toast } from "react-toastify";
import { getFollowUpsApi, markFollowUpRepliedApi } from "../../utils/api.utils.js";
import { userContext } from "../../context/userContext.js";
import { DEMO_FOLLOWUPS } from "../../data/demoData.js";
import Panel from "../common/Panel.jsx";
import Button from "../common/Button.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";

const toName = (lead) =>
  lead.name ??
  (lead.to?.[0] || lead.email || "")
    .split("@")[0]
    .replace(/[._]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const sentDate = (lead) =>
  lead.sentAt ? new Date(lead.sentAt).toLocaleDateString() : lead.date;

const SkeletonRow = () => (
  <div className="flex flex-col gap-2 border-b border-line px-4 py-3">
    <Skeleton className="h-3 w-28" />
    <Skeleton className="h-2.5 w-40" />
    <div className="mt-1 flex gap-2">
      <Skeleton className="h-7 w-28" />
      <Skeleton className="h-7 w-28" />
    </div>
  </div>
);

const FollowupQueue = ({ openFollowupModal, refreshKey, onReplied }) => {
  const navigate = useNavigate();
  const { accounts, demoMode } = useContext(userContext);
  const [leads, setLeads] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [markingId, setMarkingId] = useState(null);

  const fetchFollowUps = useCallback(async () => {
    if (demoMode) {
      setLeads(DEMO_FOLLOWUPS.slice(0, 5));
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

  const handleMarkReplied = async (lead) => {
    if (demoMode) {
      toast.info("Demo mode — marking as replied is simulated.");
      return;
    }
    const followUpId = lead.followUpId || lead.id;
    if (!followUpId) {
      toast.error("Follow-up ID missing.");
      return;
    }
    setMarkingId(followUpId);
    try {
      await markFollowUpRepliedApi(followUpId);
      toast.success("Marked as replied.");
      await Promise.all([fetchFollowUps(), onReplied?.()]);
    } catch (error) {
      console.error(error);
      toast.error("Failed to mark as replied. Please try again.");
    } finally {
      setMarkingId(null);
    }
  };

  const openCompose = (lead) =>
    openFollowupModal({
      threadId: lead.threadId,
      followUpId: lead.followUpId || lead.id,
      gmailUrl: lead.gmailUrl,
      isReplied: lead.isReplied,
      subject: lead.subject,
      email: lead.to?.[0] || lead.email,
      name: toName(lead),
      messages: [
        {
          id: lead.messageId,
          type: "initial",
          direction: "outgoing",
          subject: lead.subject,
          htmlBody: lead.body || "",
          sentAt: lead.sentAt || new Date(),
        },
      ],
      status: "Sent",
    });

  useEffect(() => {
    const init = async () => {
      await fetchFollowUps();
    };
    init();
  }, [fetchFollowUps, refreshKey]);

  return (
    <Panel
      title="Needs a follow-up"
      meta={!isLoading && leads.length ? leads.length : null}
      action={
        <Button variant="ghost" size="sm" onClick={() => navigate("/followups")}>
          View all <FiArrowRight size={13} />
        </Button>
      }
      bodyClassName="overflow-y-auto"
    >
      {isLoading && Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)}

      {!isLoading && leads.length === 0 && (
        <EmptyState
          icon={FiCheck}
          title="Nothing to chase"
          description="Applications with no reply recorded after 7 days will appear here."
        />
      )}

      {!isLoading &&
        leads.map((lead, i) => {
          const id = lead.followUpId || lead.id;
          return (
            <div key={id || i} className="border-b border-line px-4 py-3 last:border-b-0">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-[13px] font-medium text-ink">{toName(lead)}</p>
                <span className="shrink-0 font-mono text-[11px] text-ink-3">{sentDate(lead)}</span>
              </div>
              <p className="truncate font-mono text-[11px] text-ink-3">
                {lead.to?.[0] || lead.email}
              </p>
              {lead.subject && (
                <p className="mt-1 truncate text-[12.5px] text-ink-2">{lead.subject}</p>
              )}
              <div className="mt-2.5 flex gap-2">
                <Button size="sm" variant="primary" icon={FiSend} onClick={() => openCompose(lead)}>
                  Follow up
                </Button>
                <Button
                  size="sm"
                  icon={FiCornerUpLeft}
                  loading={markingId === id}
                  disabled={markingId !== null}
                  onClick={() => handleMarkReplied(lead)}
                >
                  Mark as replied
                </Button>
              </div>
            </div>
          );
        })}
    </Panel>
  );
};

export default FollowupQueue;
