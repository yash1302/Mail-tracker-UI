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
    // Below md the page grows and <main> scrolls (one scrolling area, tab scroll memory);
    // from md up the tabs' cards fill the height and scroll inside, as before. pb-5:
    // content overflowing <main>'s h-full wrapper loses <main>'s bottom padding.
    <div className="flex flex-col pb-5 md:h-full md:overflow-y-hidden md:pb-0">
      {/* Phones: the tabs reach 44px tall into <main>'s top padding, so nothing moves. */}
      <div role="tablist" className="mb-5 flex gap-4 border-b border-line sm:gap-6">
        {TABS.map(([key, label, Icon]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 pb-2.5 text-[13px] max-md:-mt-3.5 max-md:pt-3.5 font-medium transition-colors ${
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
      <div className="md:flex-1 md:overflow-y-hidden">
        <div className={tab === "compose" ? "md:h-full" : "hidden"}>
          <ComposeEmail demoMode={demoMode} />
        </div>
        {tab === "scheduled" && <ScheduledEmailsCard />}
        {tab === "sent" && <SentEmailsCard setTab={setTab} demoMode={demoMode} />}
      </div>
    </div>
  );
};

export default SendEmails;
