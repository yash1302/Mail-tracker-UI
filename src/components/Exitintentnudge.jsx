import { useEffect, useLayoutEffect, useState, useRef } from "react";
import { FiArrowRight, FiX } from "react-icons/fi";
import Button from "./common/Button.jsx";
import useToastLift from "../hooks/useToastLift.js";

const ExitIntentNudge = ({ onExploreDemo, scrollThreshold = 0.7 }) => {
  const [visible, setVisible] = useState(false);
  const hasShown = useRef(false);
  const hasInteracted = useRef(false);
  const cardRef = useRef(null);
  // Phones: room at the end of the page as tall as the card, so the footer links
  // and the last buttons can still be scrolled clear of it.
  const [room, setRoom] = useState(0);
  useToastLift(cardRef, visible);

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!visible || !el) return;
    const update = () => setRoom(window.innerHeight - el.offsetTop);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [visible]);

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
    <>
      <div aria-hidden="true" className="md:hidden" style={{ height: room }} />
      {/* Phones: a full-width card with 16px margins above the home bar; the text
        gets the whole width and "Try demo" sits under it at 44px, × top right.
        Landscape: one row (text, Try demo, ×), so it takes a quarter of the
        screen, not half. Very large text: never taller than the screen. */}
      <div
        ref={cardRef}
        data-demo-card
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-[calc(1rem+env(safe-area-inset-left,0px))] right-[calc(1rem+env(safe-area-inset-right,0px))] z-[60] md:bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] md:left-1/2 md:right-auto md:w-[min(92vw,480px)] md:-translate-x-1/2"
      >
        <div className="relative flex animate-rise flex-wrap items-center gap-4 rounded-xl border border-line bg-surface px-4 py-3.5 shadow-[0_18px_48px_rgb(23_23_26/0.16)] max-md:max-h-[calc(100dvh-2rem-env(safe-area-inset-bottom))] max-md:gap-y-3 max-md:overflow-y-auto max-md:overscroll-contain max-md:landscape:flex-nowrap max-md:landscape:py-2.5 max-md:landscape:pr-12 md:flex-nowrap md:rounded-lg">
          <div className="min-w-0 flex-1 max-md:basis-full max-md:pr-8 max-md:landscape:basis-0 max-md:landscape:pr-0">
            <p className="text-[15px] font-semibold text-ink md:text-[13.5px]">
              Want to see how it works?
            </p>
            <p className="text-[14px] text-ink-3 max-md:mt-0.5 md:text-[12.5px]">
              Try the live demo. You don&apos;t need to sign up or add a card.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            className="max-md:h-11 max-md:w-full max-md:justify-center max-md:text-[15px] max-md:landscape:w-auto max-md:landscape:shrink-0"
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
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink max-md:absolute max-md:right-1 max-md:top-1 max-md:h-11 max-md:w-11 max-md:landscape:top-1/2 max-md:landscape:-translate-y-1/2"
          >
            <FiX size={16} />
          </button>
        </div>
      </div>
    </>
  );
};

export default ExitIntentNudge;
