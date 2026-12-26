// Dev-only data and small pieces shared by the three dashboard prototypes.
// Same demo data and shaping as src/pages/Dashboard.jsx and FollowupQueue.jsx.
import { toast } from "react-toastify";
import { DASHBOARD_DEMO_EMAILS, DEMO_FOLLOWUPS, DEMO_KPI } from "../../data/demoData.js";
import { hasRecordedReply } from "../../utils/replies.js";
import {
  daysSince,
  recipientEmail,
  recipientIdentity,
  recipientLabel,
  shortDate,
} from "../../utils/recipient.js";

export const PHONE_LIMIT = 3;

export const KPI = DEMO_KPI;

export const LEADS = DEMO_FOLLOWUPS.filter((m) => m.status !== "Replied" && !m.isReplied).slice(0, 5);

export const OUTREACH = DASHBOARD_DEMO_EMAILS.slice(0, 10).map((thread) => {
  const messages = thread.messages || [];
  const lastMessage = messages[messages.length - 1] || {};
  const initialMessage = messages.find((m) => m.direction === "outgoing" && m.type === "initial");
  const email = (initialMessage?.to || [])[0] || "";
  return {
    threadId: thread.threadId,
    name: recipientLabel({ email, subject: initialMessage?.subject || thread.subject }),
    email,
    preview: lastMessage.preview || "",
    subject: lastMessage.subject || "",
    status: hasRecordedReply(thread) ? "Replied" : lastMessage.direction === "incoming" ? "Received" : "Sent",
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

// The follow-up compose popup takes this shape (copied from FollowupQueue).
export const toFollowupMail = (lead) => ({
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

export const leadInfo = (lead) => {
  const { title, subtitle, via } = recipientIdentity(lead);
  return { title, subtitle, via, email: recipientEmail(lead), days: daysSince(lead) };
};

export const ageTone = (days) => (days >= 14 ? "text-bad" : days >= 10 ? "text-warn" : "text-ink-3");

export const simulated = () => toast.info("Demo mode — this action is simulated.");

export const BANNER_TITLE = "Get replies into Mail Tracker";
export const BANNER_TEXT =
  "Install the add-on in Gmail. Open a reply with the Mail Tracker panel open and it's recorded here.";
