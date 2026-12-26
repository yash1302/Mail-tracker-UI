import { useEffect, useState, useRef } from "react";
import { FiArrowRight, FiX } from "react-icons/fi";
import Button from "./common/Button.jsx";
import { Postmark } from "./common/Logo.jsx";

const STORAGE_KEY = "mailtracker-demo-conversion-seen";

const handleGoogleAuth = () => {
  window.location.href = `${import.meta.env.VITE_BACKEND_URL}api/auth/googleSignin`;
};

const DemoConversionToast = ({
  interactionCount = 0,
  threshold = 2,
  timeFallbackMs = 30000,
}) => {
  const [visible, setVisible] = useState(false);
  const hasShown = useRef(sessionStorage.getItem(STORAGE_KEY) === "true");

  const show = () => {
    if (hasShown.current) return;
    hasShown.current = true;
    sessionStorage.setItem(STORAGE_KEY, "true");
    setVisible(true);
  };

  useEffect(() => {
    if (interactionCount < threshold) return;
    const timer = setTimeout(show, 0);
    return () => clearTimeout(timer);
  }, [interactionCount, threshold]);

  useEffect(() => {
    const timer = setTimeout(show, timeFallbackMs);
    return () => clearTimeout(timer);
  }, [timeFallbackMs]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-5 z-50 w-[min(92vw,360px)] md:bottom-5 animate-rise rounded-lg border border-line bg-surface shadow-[0_18px_48px_rgb(23_23_26/0.16)]">
      <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <Postmark size={20} className="text-stamp" />
        <span className="text-[13.5px] font-semibold text-ink">Liking what you see?</span>
        <button
          onClick={() => setVisible(false)}
          aria-label="Dismiss"
          className="ml-auto flex h-7 w-7 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink"
        >
          <FiX size={15} />
        </button>
      </div>
      <div className="p-4">
        <p className="text-[13px] leading-relaxed text-ink-2">
          This was sample data. Sign up free to connect your own Gmail and start tracking real
          applications; it takes about 10 seconds with the same Google account.
        </p>
        <Button variant="primary" onClick={handleGoogleAuth} className="mt-4 w-full justify-center">
          Sign up free <FiArrowRight size={14} />
        </Button>
        <p className="mt-2.5 text-center font-mono text-[10.5px] text-ink-3">
          Free forever · No credit card needed
        </p>
      </div>
    </div>
  );
};

export default DemoConversionToast;
