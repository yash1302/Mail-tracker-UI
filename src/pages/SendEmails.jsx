import { useState, useContext } from "react";
import { FiClock, FiEdit3, FiInbox } from "react-icons/fi";
import ComposeEmail from "../components/email/compose email/ComposeEmail.jsx";
import ScheduledEmailsCard from "../components/email/scheduled email/ScheduledEmailsCard.jsx";
import SentEmailsCard from "../components/email/sent email/SentEmailsCard.jsx";
import { userContext } from "../context/userContext.js";

const TABS = [
  ["compose", "Compose", FiEdit3],
  ["scheduled", "Scheduled", FiClock],
  ["sent", "Conversations", FiInbox],
];

const SendEmails = () => {
  const { demoMode } = useContext(userContext);
  const [tab, setTab] = useState("compose");

  return (
    <div className="flex h-full flex-col overflow-y-hidden">
      <div role="tablist" className="mb-5 flex gap-4 border-b border-line sm:gap-6">
        {TABS.map(([key, label, Icon]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 pb-2.5 text-[13px] font-medium transition-colors ${
              tab === key
                ? "border-ink text-ink"
                : "border-transparent text-ink-3 hover:text-ink-2"
            }`}
          >
            <Icon size={14} className="hidden sm:block" />
            {label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-hidden">
        <div className={tab === "compose" ? "h-full" : "hidden"}>
          <ComposeEmail demoMode={demoMode} />
        </div>
        {tab === "scheduled" && <ScheduledEmailsCard />}
        {tab === "sent" && <SentEmailsCard setTab={setTab} demoMode={demoMode} />}
      </div>
    </div>
  );
};

export default SendEmails;
