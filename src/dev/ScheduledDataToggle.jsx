import { useSearchParams } from "react-router-dom";
import { SCHEDULED_STATES } from "./scheduledFixtures.js";

// Dev-only switch for the Scheduled tab's sample data. Shown only when the URL
// has ?scheduled=<state>, so normal dev use and the phone-check pictures never
// see it. Plain chrome, not part of the design.
const ScheduledDataToggle = () => {
  const [params, setParams] = useSearchParams();
  const current = params.get("scheduled");
  if (!import.meta.env.DEV || !current) return null;

  const select = (key) => {
    const next = new URLSearchParams(params);
    next.set("scheduled", key);
    setParams(next, { replace: true });
  };

  return (
    <div
      style={{ fontFamily: "system-ui, sans-serif" }}
      className="fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] left-1/2 z-[9999] flex max-w-[calc(100vw-16px)] -translate-x-1/2 gap-0.5 overflow-x-auto rounded-full bg-neutral-200 p-0.5 text-[11px] shadow md:bottom-3"
    >
      {SCHEDULED_STATES.map(([key, label]) => (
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

export default ScheduledDataToggle;
