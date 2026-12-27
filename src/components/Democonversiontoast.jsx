import { useEffect, useState, useRef } from "react";
import { FiArrowRight, FiX } from "react-icons/fi";
import Button from "./common/Button.jsx";
import { Postmark } from "./common/Logo.jsx";
import useToastLift from "../hooks/useToastLift.js";

const STORAGE_KEY = "mailtracker-demo-conversion-seen";
const isPhone = () => window.matchMedia("(max-width: 767.98px)").matches;

const handleGoogleAuth = () => {
  window.location.href = `${import.meta.env.VITE_BACKEND_URL}api/auth/googleSignin`;
};

// paused: a popup or the demo tour is open. Phones hide the card until it
// closes (it covered the full-screen popup, and stacked on the tour card in the
// same spot); desktop unchanged.
const DemoConversionToast = ({
  paused = false,
  interactionCount = 0,
  threshold = 2,
  timeFallbackMs = 30000,
}) => {
  const [visible, setVisible] = useState(false);
  const hasShown = useRef(sessionStorage.getItem(STORAGE_KEY) === "true");

  const show = () => {
    if (hasShown.current) return;
    hasShown.current = true;
    // Desktop counts it as seen the moment it shows, as before.
    if (!isPhone()) sessionStorage.setItem(STORAGE_KEY, "true");
    setVisible(true);
  };

  // Phones count it as seen once it is on screen: they hide it while paused, so
  // leaving Dashboard before it appears doesn't use up the one showing.
  const onScreen = visible && !(paused && isPhone());
  useEffect(() => {
    if (onScreen && isPhone()) sessionStorage.setItem(STORAGE_KEY, "true");
  }, [onScreen]);

  useEffect(() => {
    if (interactionCount < threshold) return;
    const timer = setTimeout(show, 0);
    return () => clearTimeout(timer);
  }, [interactionCount, threshold]);

  useEffect(() => {
    const timer = setTimeout(show, timeFallbackMs);
    return () => clearTimeout(timer);
  }, [timeFallbackMs]);

  const cardRef = useRef(null);
  useToastLift(cardRef, visible);

  if (!visible) return null;

  return (
    <div
      ref={cardRef}
      data-demo-card={paused ? undefined : ""}
      className={`fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-[calc(1rem+env(safe-area-inset-left,0px))] right-[calc(1rem+env(safe-area-inset-right,0px))] z-50 md:left-auto md:right-[calc(1.25rem+env(safe-area-inset-right,0px))] md:w-[min(92vw,360px)] md:bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] animate-rise rounded-xl border border-line bg-surface shadow-[0_18px_48px_rgb(23_23_26/0.16)] md:rounded-lg max-md:landscape:bottom-[calc(4rem+env(safe-area-inset-bottom))] max-md:landscape:left-auto max-md:landscape:max-h-[calc(100dvh-8rem)] max-md:landscape:w-[min(440px,78vw)] max-md:landscape:overflow-y-auto max-md:landscape:overscroll-contain ${paused ? "max-md:hidden" : ""}`}
    >
      <div className="flex items-center gap-2.5 border-b border-line px-4 py-3 max-md:landscape:py-2">
        <Postmark size={20} className="text-stamp" />
        <span className="text-[15px] font-semibold text-ink md:text-[13.5px]">Liking what you see?</span>
        <button
          onClick={() => setVisible(false)}
          aria-label="Dismiss"
          className="ml-auto flex h-7 w-7 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink max-md:-my-2 max-md:-mr-2.5 max-md:h-11 max-md:w-11"
        >
          <FiX size={15} className="max-md:size-[18px]" />
        </button>
      </div>
      <div className="p-4 max-md:landscape:py-3">
        <p className="text-[14px] leading-relaxed text-ink-2 md:text-[13px] max-md:landscape:leading-normal">
          This was sample data. Sign up free to connect your own Gmail and start tracking real
          applications; it takes about 10 seconds with the same Google account.
        </p>
        <Button variant="primary" onClick={handleGoogleAuth} className="mt-4 w-full justify-center max-md:h-11 max-md:text-[15px] max-md:landscape:mt-3">
          Sign up free <FiArrowRight size={14} />
        </Button>
        <p className="mt-2.5 text-center font-mono text-[10.5px] text-ink-3 max-md:landscape:hidden">
          Free forever · No credit card needed
        </p>
      </div>
    </div>
  );
};

export default DemoConversionToast;
