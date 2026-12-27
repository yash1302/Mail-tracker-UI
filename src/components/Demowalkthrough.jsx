import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiArrowRight, FiX } from "react-icons/fi";
import useToastLift from "../hooks/useToastLift.js";

const STORAGE_KEY = "mailtracker-demo-walkthrough-seen";
const PHONE = "(max-width: 767.98px)";
const isPhone = () => window.matchMedia(PHONE).matches;

// Phones keep the tour's step while you visit other tabs (the page unmounts),
// so coming back to Dashboard carries on where you were. Lasts until reload.
let phoneStep = 0;

// paused: a popup is open. Phones hide the card until it closes (it sat on top
// of the full-screen popup and covered its header and Send); desktop unchanged.
const DemoWalkthrough = ({ steps: allSteps, paused = false, children }) => {
  // Phones skip a step whose section isn't on the page (each target carries
  // data-tour="<key>"), so the card never points at nothing and the count
  // stays true. Measured before paint; desktop keeps every step.
  const [missing, setMissing] = useState([]);
  const stepKeys = allSteps.map((s) => s.key).join();
  useLayoutEffect(() => {
    if (!isPhone()) return;
    const gone = allSteps
      .filter((s) => !document.querySelector(`[data-tour="${s.key}"]`))
      .map((s) => s.key);
    setMissing((m) => (m.join() === gone.join() ? m : gone));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepKeys]);
  const steps = missing.length ? allSteps.filter((s) => !missing.includes(s.key)) : allSteps;

  const [savedIndex, setStepIndex] = useState(() => (isPhone() ? phoneStep : 0));
  // Never past the last step (fewer steps once missing ones are skipped).
  const stepIndex = Math.min(savedIndex, Math.max(steps.length - 1, 0));
  useEffect(() => {
    if (isPhone()) phoneStep = stepIndex;
  }, [stepIndex]);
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
      setStepIndex(stepIndex + 1);
    }
  };

  const activeKey = dismissed ? null : steps[stepIndex]?.key;
  const isStepActive = (key) => activeKey === key;
  const current = steps[stepIndex];
  const isLast = stepIndex >= steps.length - 1;
  const cardRef = useRef(null);
  useToastLift(cardRef, dismissed ? null : current?.key);

  // Phones: when the tour moves on, bring the highlighted section into view
  // (Recent outreach starts below the fold). Not on the first step, so the
  // page's own scroll place is kept when the tour opens.
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    if (!activeKey || !isPhone()) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .querySelector("[data-tour-active]")
      ?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
  }, [activeKey]);

  return (
    <>
      {children(activeKey, isStepActive)}

      {!dismissed && current && (
        <div
          key={current.key}
          ref={cardRef}
          data-demo-card={paused ? undefined : ""}
          className={`fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-[calc(1rem+env(safe-area-inset-left,0px))] right-[calc(1rem+env(safe-area-inset-right,0px))] z-50 md:left-auto md:right-[calc(1.25rem+env(safe-area-inset-right,0px))] md:w-[min(92vw,340px)] md:bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] animate-rise rounded-xl bg-ink p-4 text-white shadow-[0_18px_48px_rgb(23_23_26/0.3)] md:rounded-lg max-md:landscape:bottom-[calc(4rem+env(safe-area-inset-bottom))] max-md:landscape:left-auto max-md:landscape:max-h-[calc(100dvh-8rem)] max-md:landscape:w-[min(360px,64vw)] max-md:landscape:overflow-y-auto max-md:landscape:overscroll-contain max-md:landscape:py-3 ${paused ? "max-md:hidden" : ""}`}
        >
          {/* Phones in landscape: a narrower card at the right, so the
              highlighted section stays readable on the left. */}
          <div className="mb-3 flex items-center justify-between gap-2 max-md:landscape:mb-1.5">
            <span className="font-mono text-[11px] text-white/50">
              {String(stepIndex + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
            </span>
            <button
              onClick={finish}
              aria-label="Skip walkthrough"
              className="flex h-6 w-6 items-center justify-center rounded text-white/50 transition-colors hover:bg-white/10 hover:text-white max-md:-my-2.5 max-md:-mr-2.5 max-md:h-11 max-md:w-11"
            >
              <FiX size={14} className="max-md:size-[18px]" />
            </button>
          </div>

          <p className="text-[15px] font-semibold md:text-[14px]">{current.title}</p>
          {/* phoneDesc: the step's wording for touch ("Tap" instead of "Click"). */}
          {(current.phoneDesc ?? current.desc) && (
            <p className="mt-1 text-[14px] leading-relaxed text-white/70 md:hidden">
              {current.phoneDesc ?? current.desc}
            </p>
          )}
          <p className="mt-1 text-[12.5px] leading-relaxed text-white/70 max-md:hidden">{current.desc}</p>

          <div className="mt-4 flex items-center justify-between max-md:landscape:mt-2">
            {/* Phones drop the dots: "01 / 03" above already counts, and the
                buttons need the room (translated labels, many steps). */}
            <div className="flex gap-1 max-md:hidden">
              {steps.map((s, i) => (
                <span
                  key={s.key}
                  className={`h-1 rounded-full transition-all ${i === stepIndex ? "w-5 bg-stamp" : "w-2 bg-white/20"}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1 max-md:-mb-1.5 max-md:-mr-1.5 max-md:ml-auto max-md:flex-wrap max-md:justify-end max-md:gap-2">
              <button
                onClick={finish}
                className="rounded-md px-2.5 py-1.5 text-[12px] text-white/60 transition-colors hover:text-white max-md:h-11 max-md:px-3 max-md:text-[14px]"
              >
                Skip
              </button>
              <button
                onClick={next}
                className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-[12px] font-medium text-ink transition-colors hover:bg-paper max-md:h-11 max-md:px-4 max-md:text-[14px]"
              >
                {isLast ? "Got it" : "Next"} <FiArrowRight size={12} className="max-md:size-[14px]" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DemoWalkthrough;
