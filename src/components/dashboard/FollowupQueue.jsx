import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowRight, FiCheck } from "react-icons/fi";
import { getFollowUpsApi } from "../../utils/api.utils.js";
import { userContext } from "../../context/userContext.js";
import { useDemoFollowups } from "../../hooks/useDemoFollowups.js";
import { recipientEmail, recipientLabel } from "../../utils/recipient.js";
import Panel from "../common/Panel.jsx";
import Button from "../common/Button.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import FollowUpRow from "../followups/FollowUpRow.jsx";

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

const FollowupQueue = ({ openFollowupModal, refreshKey, onReplied }) => {
  const navigate = useNavigate();
  const { accounts, demoMode } = useContext(userContext);
  const [leads, setLeads] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const demoFollowups = useDemoFollowups();

  const fetchFollowUps = useCallback(async () => {
    if (demoMode) {
      setLeads(demoFollowups.filter((m) => m.status !== "Replied" && !m.isReplied).slice(0, 5));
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
  }, [accounts, demoMode, demoFollowups]);

  const refresh = async () => {
    await Promise.all([fetchFollowUps(), onReplied?.()]);
  };

  const openCompose = (lead) =>
    openFollowupModal({
      threadId: lead.threadId,
      followUpId: lead.followUpId || lead.id,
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
        leads.map((lead, i) => (
          <FollowUpRow
            key={lead.followUpId || lead.id || i}
            row={lead}
            compact
            openCompose={openCompose}
            handlegetFollowUpsApi={refresh}
          />
        ))}
    </Panel>
  );
};

export default FollowupQueue;
