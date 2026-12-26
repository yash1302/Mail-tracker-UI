import { useEffect, useState, useRef } from "react";
import { FiArrowRight, FiX } from "react-icons/fi";
import Button from "./common/Button.jsx";

const ExitIntentNudge = ({ onExploreDemo, scrollThreshold = 0.7 }) => {
  const [visible, setVisible] = useState(false);
  const hasShown = useRef(false);
  const hasInteracted = useRef(false);

  useEffect(() => {
    const trigger = () => {
      if (hasShown.current || hasInteracted.current) return;
      hasShown.current = true;
      setVisible(true);
    };

    const onScroll = () => {
      const scrolled =
        window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
      if (scrolled >= scrollThreshold) trigger();
    };

    const onMouseLeave = (e) => {
      if (e.clientY <= 0) trigger();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [scrollThreshold]);

  if (!visible) return null;

  const close = () => {
    hasInteracted.current = true;
    setVisible(false);
  };

  return (
    <div className="fixed bottom-5 left-1/2 z-[60] w-[min(92vw,480px)] -translate-x-1/2">
      <div className="flex animate-rise items-center gap-4 rounded-lg border border-line bg-surface px-4 py-3.5 shadow-[0_18px_48px_rgb(23_23_26/0.16)]">
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold text-ink">Want to see how it works?</p>
          <p className="text-[12.5px] text-ink-3">
            Try the live demo. You don&apos;t need to sign up or add a card.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            close();
            onExploreDemo?.();
          }}
        >
          Try demo <FiArrowRight size={13} />
        </Button>
        <button
          onClick={close}
          aria-label="Dismiss"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink"
        >
          <FiX size={16} />
        </button>
      </div>
    </div>
  );
};

export default ExitIntentNudge;
