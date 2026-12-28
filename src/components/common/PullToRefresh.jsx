import { useEffect, useRef, useState } from "react";
import { FiRefreshCw } from "react-icons/fi";

const PHONE = "(max-width: 767.98px)";
const TRIGGER = 56; // how far the icon has to come down before letting go refreshes
const MAX = 84;

// Phones only: pulling a list down from its top refreshes it, as in a native mail
// app. The page is not reloaded, so nothing half-written elsewhere is lost. Place it
// anywhere inside <main>, which is the scrolling area below md.
const PullToRefresh = ({ onRefresh, disabled = false }) => {
  const anchor = useRef(null);
  const [pull, setPull] = useState(0);
  const [top, setTop] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const main = anchor.current?.closest("main");
    if (!main || disabled || isRefreshing) return;

    let start = null;
    let isPulling = false;
    let distance = 0;

    const reset = () => {
      start = null;
      isPulling = false;
      distance = 0;
      setPull(0);
    };

    const onStart = (e) => {
      if (isPulling) reset();
      start = null;
      if (e.touches.length !== 1 || main.scrollTop > 0) return;
      if (!window.matchMedia(PHONE).matches || e.target.closest('[role="dialog"]')) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const onMove = (e) => {
      if (!start) return;
      if (e.touches.length !== 1) return reset();
      const dx = e.touches[0].clientX - start.x;
      const dy = e.touches[0].clientY - start.y;
      if (!isPulling) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        // Scrolling up the page, or swiping a sideways strip.
        if (dy <= Math.abs(dx) || main.scrollTop > 0) {
          start = null;
          return;
        }
        isPulling = true;
        setTop(main.getBoundingClientRect().top);
      }
      if (e.cancelable) e.preventDefault();
      distance = Math.min(Math.max(dy, 0) * 0.5, MAX);
      setPull(distance);
    };

    const onEnd = async () => {
      const shouldRefresh = isPulling && distance >= TRIGGER;
      reset();
      if (!shouldRefresh) return;
      setIsRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
      }
    };

    main.addEventListener("touchstart", onStart, { passive: true });
    // Not passive: preventDefault stops iOS from bouncing the page under the icon.
    main.addEventListener("touchmove", onMove, { passive: false });
    main.addEventListener("touchend", onEnd);
    main.addEventListener("touchcancel", reset);
    return () => {
      main.removeEventListener("touchstart", onStart);
      main.removeEventListener("touchmove", onMove);
      main.removeEventListener("touchend", onEnd);
      main.removeEventListener("touchcancel", reset);
    };
  }, [onRefresh, disabled, isRefreshing]);

  const offset = isRefreshing ? TRIGGER : pull;

  return (
    <div ref={anchor} role="status" className="fixed left-1/2 z-30 md:hidden" style={{ top }}>
      {offset > 0 && (
        <span
          className="-ml-[18px] flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-2"
          style={{
            transform: `translateY(${offset - 36}px)`,
            opacity: Math.min(offset / TRIGGER, 1),
          }}
        >
          <FiRefreshCw
            size={16}
            className={`${isRefreshing ? "animate-spin motion-reduce:animate-none" : ""} ${offset >= TRIGGER ? "text-stamp" : ""}`}
            style={isRefreshing ? undefined : { transform: `rotate(${pull * 4}deg)` }}
          />
          {isRefreshing && <span className="sr-only">Refreshing</span>}
        </span>
      )}
    </div>
  );
};

export default PullToRefresh;
