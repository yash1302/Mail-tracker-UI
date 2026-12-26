import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AnalyticsCards from "../components/dashboard/AnalyticsCards.jsx";
import AddonOnboarding from "../components/dashboard/AddonOnboarding.jsx";
import FollowupQueue from "../components/dashboard/FollowupQueue.jsx";
import OutreachTable from "../components/common/OutreachTable.jsx";
import EmailDetailModal from "../components/modals/EmailDetailModal.jsx";
import { getSentEmails, getDashboardKPI } from "../utils/api.utils.js";
import { userContext } from "../context/userContext.js";
import { hasRecordedReply } from "../utils/replies.js";
import { recipientLabel, shortDate } from "../utils/recipient.js";
import { toast } from "react-toastify";
import { FiArrowRight } from "react-icons/fi";
import Panel from "../components/common/Panel.jsx";
import Button from "../components/common/Button.jsx";
import { DASHBOARD_DEMO_EMAILS, DEMO_KPI } from "../data/demoData.js";
import DemoConversionToast from "../components/Democonversiontoast.jsx";
import DemoWalkthrough from "../components/Demowalkthrough.jsx";
import { useFixture } from "../hooks/useFixture.js";

const WALKTHROUGH_STEPS = [
  {
    key: "analytics",
    title: "Your outreach analytics",
    desc: "See applications sent, recorded reply rate, and click rate. The numbers update as you send.",
  },
  {
    key: "followups",
    title: "Auto follow-up queue",
    desc: "No reply recorded after 7 days? It lands here automatically. One click sends the follow-up.",
  },
  {
    key: "outreach",
    title: "Recent outreach",
    desc: "Every application you've sent, with opens, clicks, and recorded replies. Click any row to see the full thread.",
  },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const { accounts, demoMode } = useContext(userContext);
  const demoEmails = useFixture("threads", DASHBOARD_DEMO_EMAILS);
  const demoKpi = useFixture("kpi", DEMO_KPI);

  const [viewMail, setViewMail] = useState(null);
  const [emails, setEmails] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [followupRefreshKey, setFollowupRefreshKey] = useState(0);
  const [analyticsFilter, setAnalyticsFilter] = useState("7d");
  const [kpi, setKpi] = useState({
    totalSent: 0,
    totalReplied: 0,
    replyRate: 0,
    totalClicked: 0,
    clickRate: 0,
    interestedLeads: 0,
    noResponse: 0,
    uniqueFollowedUp: 0,
    followupNeeded: 0,
    totalDrafts: 0,
  });
  const [forceCompose, setForceCompose] = useState(false);

  // In-demo conversion hook: counts real interactions (row opens, followup
  // clicks, refresh clicks) so the signup card only appears after genuine
  // engagement, not immediately on page load.
  const [interactionCount, setInteractionCount] = useState(0);
  const trackInteraction = () => {
    if (demoMode) setInteractionCount((c) => c + 1);
  };

  const refreshFollowups = () => {
    setFollowupRefreshKey((prev) => prev + 1);
  };

  const handleGetKpi = useCallback(async () => {
    if (demoMode) {
      setKpi(demoKpi);
      return;
    }
    if (!accounts?.length) return;
    try {
      const result = await getDashboardKPI(
        accounts[0].id,
        accounts[0].gmailAccountId,
        analyticsFilter,
      );
      setKpi(result.data.data);
    } catch (_error) {
      console.error("Failed to fetch KPI:", _error);
    }
  }, [accounts, analyticsFilter, demoMode, demoKpi]);

  const handleGetSentEmails = useCallback(async () => {
    if (demoMode) {
      setEmails(demoEmails);
      setIsLoading(false);
      return;
    }
    if (!accounts?.length) return;
    setIsLoading(true);
    try {
      const result = await getSentEmails(
        accounts[0].gmailAccountId,
        accounts[0].id,
      );
      setEmails(result.data || []);
    } catch (_error) {
      console.error(_error);
      toast.error("Failed to fetch recent outreach.");
    } finally {
      setIsLoading(false);
    }
  }, [accounts, demoMode, demoEmails]);

  const refreshAll = useCallback(async () => {
    await Promise.all([handleGetKpi(), handleGetSentEmails()]);
  }, [handleGetKpi, handleGetSentEmails]);

  const handleRefresh = async () => {
    trackInteraction();
    if (demoMode) {
      toast.info("Demo mode — data is simulated.");
      return;
    }
    if (!accounts?.length) return;
    setIsRefreshing(true);
    refreshFollowups();
    try {
      await refreshAll();
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (demoMode) {
      setKpi(demoKpi);
      setEmails(demoEmails);
      setIsLoading(false);
      return;
    }
    if (accounts?.length) {
      refreshAll();
    }
  }, [accounts, demoMode, demoKpi, demoEmails, refreshAll]);

  const formattedEmails = emails.slice(0, 10).map((thread) => {
    const messages = thread.messages || [];
    const lastMessage = messages[messages.length - 1] || {};

    const initialMessage = messages.find(
      (msg) => msg.direction === "outgoing" && msg.type === "initial",
    );

    const email = (initialMessage?.to || [])[0] || "";

    // Same identity as the follow-up queue: company first, then the person.
    const name = recipientLabel({ email, subject: initialMessage?.subject || thread.subject });

    return {
      threadId: thread.threadId,
      name,
      email,
      preview: lastMessage.preview || "",
      subject: lastMessage.subject || "",
      status: hasRecordedReply(thread)
        ? "Replied"
        : lastMessage.direction === "incoming"
          ? "Received"
          : "Sent",
      date: shortDate(thread.lastActivityAt ?? lastMessage.sentAt),
      openCount: lastMessage.opensCount || 0,
      clicksCount: thread.totalClicks || 0,
      messages,
      followUpCount: messages.filter((m) => m.type === "followup").length,
      replies: messages.filter((m) => m.direction === "incoming").length,
      isReplied: hasRecordedReply(thread),
      followUpId: thread.followUpId,
      gmailUrl: thread.gmailUrl,
    };
  });

  const highlight = (isActive) =>
    isActive ? "ring-2 ring-stamp ring-offset-4 ring-offset-paper rounded-lg" : "";

  return (
    <DemoWalkthrough steps={demoMode ? WALKTHROUGH_STEPS : []}>
      {(activeKey, isStepActive) => (
        <div className="flex h-full min-h-0 flex-col gap-6">
          <AddonOnboarding />

          <div className={`transition-shadow ${highlight(isStepActive("analytics"))}`}>
            <AnalyticsCards
              kpi={kpi}
              onRefresh={handleRefresh}
              isRefreshing={isRefreshing}
              analyticsFilter={analyticsFilter}
              setAnalyticsFilter={setAnalyticsFilter}
            />
          </div>

          <div className="grid min-h-[420px] flex-1 grid-cols-1 gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
            <div className={`flex min-h-0 flex-col ${highlight(isStepActive("followups"))}`}>
              <FollowupQueue
                refreshKey={followupRefreshKey}
                onReplied={refreshAll}
                openFollowupModal={(lead) => {
                  trackInteraction();
                  setViewMail(lead);
                  setForceCompose(true);
                }}
              />
            </div>

            <Panel
              title="Recent outreach"
              meta={!isLoading && formattedEmails.length ? `last ${formattedEmails.length}` : null}
              action={
                <Button variant="ghost" size="sm" onClick={() => navigate("/send_mail")}>
                  View all <FiArrowRight size={13} />
                </Button>
              }
              className={highlight(isStepActive("outreach"))}
            >
              <OutreachTable
                recentOutreachPreview={formattedEmails}
                setViewMail={(row) => {
                  trackInteraction();
                  setViewMail(row);
                }}
                isLoading={isLoading}
              />
            </Panel>
          </div>

          {viewMail && (
            <EmailDetailModal
              viewMail={viewMail}
              setViewMail={(val) => {
                setViewMail(val);
                if (!val) {
                  setForceCompose(false);
                }
              }}
              handleGetSentEmails={refreshAll}
              forceCompose={forceCompose}
              onFollowupSent={refreshFollowups}
            />
          )}

          {demoMode && (
            <DemoConversionToast interactionCount={interactionCount} threshold={2} />
          )}
        </div>
      )}
    </DemoWalkthrough>
  );
};

export default Dashboard;
