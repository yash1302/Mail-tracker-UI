import { useSearchParams } from "react-router-dom";
import { SCHEDULED_STATES } from "./scheduledFixtures.js";
import { THREAD_STATES } from "./threadFixtures.js";
import { DASHBOARD_STATES } from "./dashboardFixtures.js";
import { FOLLOWUP_STATES } from "./followupFixtures.js";
import { CONTACT_STATES } from "./contactFixtures.js";
import { ACCOUNT_STATES } from "./settingsFixtures.js";
import { TOUR_STATES } from "./tourFixtures.js";

// Dev-only switch for the Send emails list fixtures: ?scheduled=<state> for the
// Scheduled tab, ?threads=<state> for Conversations. Shown only when the URL has
// that param, so normal dev use and the phone-check pictures never see it.
// Plain chrome, not part of the design.
const ParamToggle = ({ param, states }) => {
  const [params, setParams] = useSearchParams();
  const current = params.get(param);
  if (!import.meta.env.DEV || !current) return null;

  const select = (key) => {
    const next = new URLSearchParams(params);
    next.set(param, key);
    setParams(next, { replace: true });
  };

  return (
    <div
      style={{ fontFamily: "system-ui, sans-serif" }}
      className="fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] left-1/2 z-[9999] flex max-w-[calc(100vw-16px)] -translate-x-1/2 gap-0.5 overflow-x-auto rounded-full bg-neutral-200 p-0.5 text-[11px] shadow md:bottom-3"
    >
      {states.map(([key, label]) => (
        <button
          key={key}
          type="button"
          onClick={() => select(key)}
          className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 ${
            current === key ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-600"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

const ScheduledDataToggle = () => <ParamToggle param="scheduled" states={SCHEDULED_STATES} />;
export const ThreadDataToggle = () => <ParamToggle param="threads" states={THREAD_STATES} />;
export const DashboardDataToggle = () => <ParamToggle param="dash" states={DASHBOARD_STATES} />;
export const FollowupDataToggle = () => <ParamToggle param="queue" states={FOLLOWUP_STATES} />;
export const ContactDataToggle = () => <ParamToggle param="contacts" states={CONTACT_STATES} />;
export const AccountDataToggle = () => <ParamToggle param="acct" states={ACCOUNT_STATES} />;
export const TourDataToggle = () => <ParamToggle param="tour" states={TOUR_STATES} />;

export default ScheduledDataToggle;
