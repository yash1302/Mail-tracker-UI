import { useLocation, useSearchParams } from "react-router-dom";

// Dev-only switch for the follow-up row fixtures. Rendered only when
// import.meta.env.DEV (see MainLayout). Deliberately plain: it's chrome,
// not part of the design under test.
const STATES = [
  ["", "Demo data"],
  ["worst", "Worst case"],
  ["empty", "Empty"],
  ["one", "One"],
  ["huge", "1,000 rows"],
];

const PATHS = ["/followups", "/dashboard", "/"];

const DataToggle = () => {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  if (!PATHS.includes(pathname)) return null;

  const current = params.get("data") || "";

  return (
    <div
      role="radiogroup"
      aria-label="Follow-up fixture"
      style={{
        position: "fixed",
        bottom: 12,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 60,
        display: "flex",
        gap: 2,
        padding: 3,
        borderRadius: 8,
        background: "#e5e5e5",
        font: "12px system-ui, sans-serif",
        boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
      }}
    >
      {STATES.map(([value, label]) => {
        const active = current === value;
        return (
          <button
            key={value || "demo"}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => {
              const next = new URLSearchParams(params);
              if (value) next.set("data", value);
              else next.delete("data");
              setParams(next, { replace: true });
            }}
            style={{
              border: 0,
              borderRadius: 6,
              padding: "4px 10px",
              background: active ? "#fff" : "transparent",
              color: active ? "#111" : "#555",
              fontWeight: active ? 600 : 400,
              boxShadow: active ? "0 1px 2px rgba(0,0,0,0.12)" : "none",
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

export default DataToggle;
