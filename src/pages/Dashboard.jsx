import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AnalyticsCards from "../components/dashboard/AnalyticsCards.jsx";
import AddonOnboarding from "../components/dashboard/AddonOnboarding.jsx";
import FollowupQueue from "../components/dashboard/FollowupQueue.jsx";
import PullToRefresh from "../components/common/PullToRefresh.jsx";
import OutreachTable from "../components/common/OutreachTable.jsx";
import EmailDetailModal from "../components/modals/EmailDetailModal.jsx";
import { getSentEmails, getDashboardKPI } from "../utils/api.utils.js";
import { userContext } from "../context/userContext.js";
import { hasRecordedReply } from "../utils/replies.js";
import { recipientLabel, shortDate } from "../utils/recipient.js";
import { toast } from "react-toastify";
import DashboardPanel from "../components/dashboard/DashboardPanel.jsx";
import { DASHBOARD_DEMO_EMAILS, DEMO_KPI } from "../data/demoData.js";
import DemoConversionToast from "../components/Democonversiontoast.jsx";
import DemoWalkthrough from "../components/Demowalkthrough.jsx";
import { useDevDashboard } from "../dev/dashboardFixtures.js";
import { DashboardDataToggle, TourDataToggle } from "../dev/ScheduledDataToggle.jsx";
import { useDevTourSteps } from "../dev/tourFixtures.js";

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
    phoneDesc: "No reply recorded after 7 days? It lands here automatically. One tap sends the follow-up.",
  },
  {
    key: "outreach",
    title: "Recent outreach",
    desc: "Every application you've sent, with opens, clicks, and recorded replies. Click any row to see the full thread.",
    phoneDesc: "Every application you've sent, with opens, clicks, and recorded replies. Tap any row to see the full thread.",
  },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const { accounts, demoMode } = useContext(userContext);

  const [viewMail, setViewMail] = useState(null);
  const [emails, setEmails] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [kpiLoading, setKpiLoading] = useState(false);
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
      setKpi(DEMO_KPI);
      return;
    }
    if (!accounts?.length) return;
    setKpiLoading(true);
    try {
      const result = await getDashboardKPI(
        accounts[0].id,
        accounts[0].gmailAccountId,
        analyticsFilter,
      );
      setKpi(result.data.data);
    } catch (_error) {
      console.error("Failed to fetch KPI:", _error);
    } finally {
      setKpiLoading(false);
    }
  }, [accounts, analyticsFilter, demoMode]);

  const handleGetSentEmails = useCallback(async () => {
    if (demoMode) {
      setEmails(DASHBOARD_DEMO_EMAILS);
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
  }, [accounts, demoMode]);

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
      setKpi(DEMO_KPI);
      setEmails(DASHBOARD_DEMO_EMAILS);
      setIsLoading(false);
      return;
    }
    if (accounts?.length) {
      refreshAll();
    }
  }, [accounts, demoMode, refreshAll]);

  // Dev-only ?dash=<state> fixtures (null otherwise).
  const dev = useDevDashboard();
  const devTourSteps = useDevTourSteps();
  const shownKpi = dev?.kpi ?? kpi;
  const shownLoading = dev?.loading ?? isLoading;

  const formattedEmails = (dev?.emails ?? emails).slice(0, 10).map((thread) => {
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
      autoFollowUp: thread.autoFollowUp,
      gmailUrl: thread.gmailUrl,
    };
  });

  const highlight = (isActive) =>
    isActive ? "ring-2 ring-stamp ring-offset-4 ring-offset-paper rounded-lg max-md:scroll-mt-2" : "";

  return (
    <DemoWalkthrough steps={demoMode ? (devTourSteps ?? WALKTHROUGH_STEPS) : []} paused={!!viewMail}>
      {(activeKey, isStepActive) => (
        // Phones: natural height so <main> is the one scrolling area.
        // While the tour runs, phones get room at the end so the last section can
        // scroll to the top, clear of the tour card.
        <div
          className={`flex min-h-0 flex-col gap-5 pb-5 md:h-full md:gap-6 md:pb-0 ${activeKey ? "max-md:pb-[50dvh]" : ""}`}
        >
          <PullToRefresh
            onRefresh={handleRefresh}
            disabled={!accounts?.length || isLoading || isRefreshing || !!viewMail || !!activeKey}
          />
          <AddonOnboarding />

          <div
            data-tour="analytics"
            data-tour-active={isStepActive("analytics") || undefined}
            className={`transition-shadow ${highlight(isStepActive("analytics"))}`}
          >
            <AnalyticsCards
              kpi={shownKpi}
              onRefresh={handleRefresh}
              isRefreshing={isRefreshing}
              isLoading={dev?.loading ?? kpiLoading}
              analyticsFilter={analyticsFilter}
              setAnalyticsFilter={setAnalyticsFilter}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:min-h-[420px] md:flex-1 md:gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
            <div
              data-tour="followups"
              data-tour-active={isStepActive("followups") || undefined}
              className={`flex min-h-0 flex-col ${highlight(isStepActive("followups"))}`}
            >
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

            <DashboardPanel
              title="Recent outreach"
              meta={!shownLoading && formattedEmails.length ? `last ${formattedEmails.length}` : null}
              phoneMeta={false}
              onSeeAll={() => navigate("/send_mail")}
              className={highlight(isStepActive("outreach"))}
              data-tour="outreach"
              data-tour-active={isStepActive("outreach") || undefined}
            >
              <OutreachTable
                recentOutreachPreview={formattedEmails}
                setViewMail={(row) => {
                  trackInteraction();
                  setViewMail(row);
                }}
                isLoading={shownLoading}
                phoneLimit={3}
              />
            </DashboardPanel>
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

          {import.meta.env.DEV && <DashboardDataToggle />}
          {import.meta.env.DEV && <TourDataToggle />}

          {demoMode && (
            <DemoConversionToast
              interactionCount={interactionCount}
              threshold={2}
              paused={!!viewMail || !!activeKey}
            />
          )}
        </div>
      )}
    </DemoWalkthrough>
  );
};

export default Dashboard;
