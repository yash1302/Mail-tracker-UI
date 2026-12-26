import { useState } from "react";
import { FiArrowRight, FiX } from "react-icons/fi";

const STORAGE_KEY = "mailtracker-demo-walkthrough-seen";

const DemoWalkthrough = ({ steps, children }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem(STORAGE_KEY) === "true",
  );

  const finish = () => {
    sessionStorage.setItem(STORAGE_KEY, "true");
    setDismissed(true);
  };

  const next = () => {
    if (stepIndex >= steps.length - 1) {
      finish();
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  const activeKey = dismissed ? null : steps[stepIndex]?.key;
  const isStepActive = (key) => activeKey === key;
  const current = steps[stepIndex];
  const isLast = stepIndex >= steps.length - 1;

  return (
    <>
      {children(activeKey, isStepActive)}

      {!dismissed && current && (
        <div
          key={current.key}
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-5 z-50 w-[min(92vw,340px)] md:bottom-5 animate-rise rounded-lg bg-ink p-4 text-white shadow-[0_18px_48px_rgb(23_23_26/0.3)]"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-white/50">
              {String(stepIndex + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
            </span>
            <button
              onClick={finish}
              aria-label="Skip walkthrough"
              className="flex h-6 w-6 items-center justify-center rounded text-white/50 transition-colors hover:bg-white/10 hover:text-white"
            >
              <FiX size={14} />
            </button>
          </div>

          <p className="text-[14px] font-semibold">{current.title}</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-white/70">{current.desc}</p>

          <div className="mt-4 flex items-center justify-between">
            <div className="flex gap-1">
              {steps.map((s, i) => (
                <span
                  key={s.key}
                  className={`h-1 rounded-full transition-all ${i === stepIndex ? "w-5 bg-stamp" : "w-2 bg-white/20"}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={finish}
                className="rounded-md px-2.5 py-1.5 text-[12px] text-white/60 transition-colors hover:text-white"
              >
                Skip
              </button>
              <button
                onClick={next}
                className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-[12px] font-medium text-ink transition-colors hover:bg-paper"
              >
                {isLast ? "Got it" : "Next"} <FiArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DemoWalkthrough;
