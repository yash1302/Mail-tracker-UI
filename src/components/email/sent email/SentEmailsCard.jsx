import { useCallback, useContext, useEffect, useState } from "react";
import OutreachTable from "../../common/OutreachTable.jsx";
import PullToRefresh from "../../common/PullToRefresh.jsx";
import ShowMore, { PAGE_SIZE } from "../../common/ShowMore.jsx";
import SentEmailsHeader from "./SentEmailsHeader.jsx";
import EmailDetailModal from "../../modals/EmailDetailModal.jsx";
import { toast } from "react-toastify";
import { getSentEmails } from "../../../utils/api.utils.js";
import { hasRecordedReply } from "../../../utils/replies.js";
import { recipientLabel, shortDate } from "../../../utils/recipient.js";
import { userContext } from "../../../context/userContext.js";
import { DEMO_EMAILS } from "../../../data/demoData.js";
import { useDevThreads } from "../../../dev/threadFixtures.js";
import { ThreadDataToggle } from "../../../dev/ScheduledDataToggle.jsx";

const SentEmailsCard = ({ setTab }) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [viewEmail, setViewEmail] = useState(null);
  const [realEmails, setEmails] = useState([]);
  // Dev-only: ?threads=worst|one|empty|huge swaps the list (/break-ui).
  const emails = useDevThreads(realEmails);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { accounts, demoMode } = useContext(userContext);

  const fetchSentEmails = useCallback(async () => {
    try {
      const result = await getSentEmails(
        accounts[0].gmailAccountId,
        accounts[0].id,
      );
      setEmails(result.data);
    } catch (_error) {
      console.error(_error);
      toast.error("Failed to fetch sent emails. Please try again.");
    }
  }, [accounts]);

  const handleGetSentEmails = useCallback(async () => {
    if (demoMode) {
      setEmails(DEMO_EMAILS);
      return;
    }
    setIsLoading(true);
    await fetchSentEmails();
    setIsLoading(false);
  }, [demoMode, fetchSentEmails]);

  // Keeps the list on screen while it updates, unlike the first load.
  const handleRefresh = async () => {
    if (demoMode) {
      toast.info("Demo mode — data is simulated.");
      return;
    }
    setIsRefreshing(true);
    await fetchSentEmails();
    setIsRefreshing(false);
  };

  useEffect(() => {
    const init = async () => {
      if (accounts?.length) {
        await handleGetSentEmails();
      }
    };
    init();
  }, [accounts, handleGetSentEmails]);

  const filtered = emails.filter((thread) => {
    const q = search.toLowerCase();

    const messages = thread.messages || [];
    const lastMessage = messages[messages.length - 1] || {};

    const toEmails = (lastMessage.to || []).join(", ").toLowerCase();

    const hasReply = hasRecordedReply(thread);
    const hasFollowUp = messages.some((m) => m.type === "followup");
    const hasClicks = (thread.totalClicks || 0) > 0;

    const isHotLead = hasClicks && !hasReply;

    const matchesFilter =
      statusFilter === "All" ||
      (statusFilter === "Sent" && !hasReply) ||
      (statusFilter === "Replied" && hasReply) ||
      (statusFilter === "Follow-ups" && hasFollowUp) ||
      (statusFilter === "Clicked" && hasClicks) ||
      (statusFilter === "Hot Leads" && isHotLead);

    return (
      matchesFilter &&
      (toEmails.includes(q) ||
        (lastMessage.subject || "").toLowerCase().includes(q))
    );
  });

  const formattedEmails = filtered.slice(0, limit).map((thread) => {
    const messages = thread.messages || [];
    const lastMessage = messages[messages.length - 1] || {};

    const initialMessage = messages.find(
      (msg) => msg.direction === "outgoing" && msg.type === "initial",
    );

    const email = (initialMessage?.to || [])[0] || "";

    // Same identity as the follow-up queue: company first, then the person.
    const name = recipientLabel({ email, subject: initialMessage?.subject || thread.subject });
    let status = "Sent";
    if (thread.totalClicks > 0) status = "Clicked";
    if (messages.some((m) => m.type === "followup")) status = "Follow-up";
    if (hasRecordedReply(thread)) status = "Replied";

    return {
      threadId: thread.threadId,
      name,
      email,
      preview: lastMessage.preview || "",
      subject: lastMessage.subject || "",
      status: status,
      date: shortDate(thread.lastActivityAt ?? lastMessage.sentAt),
      openCount: lastMessage.opensCount || 0,
      clicksCount: thread.totalClicks || 0,
      messages: messages,
      followUpCount: messages.filter((m) => m.type === "followup").length,
      replies: thread.replies,
      isReplied: hasRecordedReply(thread),
      followUpId: thread.followUpId,
      autoFollowUp: thread.autoFollowUp,
      gmailUrl: thread.gmailUrl,
    };
  });

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface">
      <PullToRefresh
        onRefresh={handleRefresh}
        disabled={!accounts?.length || isLoading || isRefreshing || !!viewEmail}
      />
      <SentEmailsHeader
        filtered={filtered}
        search={search}
        setSearch={(value) => {
          setSearch(value);
          setLimit(PAGE_SIZE);
        }}
        statusFilter={statusFilter}
        setStatusFilter={(value) => {
          setStatusFilter(value);
          setLimit(PAGE_SIZE);
        }}
        setTab={setTab}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={accounts?.length ? handleRefresh : undefined}
      />

      <div
        className={`flex-1 overflow-y-hidden ${isRefreshing ? "pointer-events-none opacity-50" : ""}`}
      >
        <OutreachTable
          recentOutreachPreview={formattedEmails}
          setViewMail={setViewEmail}
          isLoading={isLoading}
          footer={
            <ShowMore
              shown={limit}
              total={filtered.length}
              onMore={() => setLimit((n) => n + PAGE_SIZE)}
            />
          }
        />
      </div>

      {viewEmail && (
        <EmailDetailModal
          viewMail={viewEmail}
          setViewMail={setViewEmail}
          handleGetSentEmails={handleGetSentEmails}
        />
      )}

      {import.meta.env.DEV && <ThreadDataToggle />}
    </div>
  );
};

export default SentEmailsCard;
