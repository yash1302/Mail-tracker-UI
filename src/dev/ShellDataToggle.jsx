import { SHELL_STATES, setShellState, useShellState } from "./shellFixtures.js";

// Dev-only switch for the app shell's /break-ui fixtures. Shown only after
// ?shell=<state> was opened in this tab, so normal dev use and the phone-check
// pictures never see it. Plain chrome, not part of the design; sits at the top
// so it never covers the compose form's own toggle at the bottom.
const ShellDataToggle = () => {
  const current = useShellState();
  if (!import.meta.env.DEV || !current) return null;

  return (
    <div
      style={{ fontFamily: "system-ui, sans-serif" }}
      className="fixed left-1/2 top-[3.75rem] z-[9999] flex max-w-[calc(100vw-16px)] -translate-x-1/2 gap-0.5 overflow-x-auto rounded-full bg-neutral-200 p-0.5 text-[11px] shadow"
    >
      {SHELL_STATES.map(([key, label]) => (
        <button
          key={key}
          type="button"
          onClick={() => setShellState(key)}
          className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 ${
            current === key ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-600"
          }`}
        >
          {label}
        </button>
      ))}
      <button
        type="button"
        aria-label="Close data switch"
        onClick={() => setShellState(null)}
        className="shrink-0 rounded-full px-2 py-1 text-neutral-600"
      >
        ×
      </button>
    </div>
  );
};

export default ShellDataToggle;
