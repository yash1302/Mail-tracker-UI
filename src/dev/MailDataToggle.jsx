import { useSearchParams } from "react-router-dom";
import { MAIL_STATES } from "./mailFixtures.js";

// Dev-only switch for the email popup's /break-ui fixtures. Shown only when the
// URL has ?mail=<state>, so normal dev use and the phone-check pictures never
// see it. Plain chrome, not part of the design.
const MailDataToggle = () => {
  const [params, setParams] = useSearchParams();
  const current = params.get("mail");
  if (!import.meta.env.DEV || !current) return null;

  const select = (key) => {
    const next = new URLSearchParams(params);
    next.set("mail", key);
    setParams(next, { replace: true });
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{ fontFamily: "system-ui, sans-serif" }}
      className="fixed bottom-16 left-1/2 z-[9999] flex max-w-[calc(100vw-16px)] -translate-x-1/2 gap-0.5 overflow-x-auto rounded-full bg-neutral-200 p-0.5 text-[11px] shadow"
    >
      {MAIL_STATES.map(([key, label]) => (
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

export default MailDataToggle;
