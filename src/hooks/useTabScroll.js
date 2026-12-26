import { useCallback, useLayoutEffect, useRef } from "react";

// Phones only (below md): each section keeps its own scroll position, as a native
// tab bar does. Without it the shared <main> carried the last page's scroll over,
// so a new section could open halfway down. Desktop keeps its current behaviour.
const PHONE = "(max-width: 767.98px)";

const useTabScroll = (pathname) => {
  const ref = useRef(null);
  const saved = useRef(new Map());

  useLayoutEffect(() => {
    const main = ref.current;
    if (!main || !window.matchMedia(PHONE).matches) return;

    const top = saved.current.get(pathname) ?? 0;
    // Lists can still be loading: the browser clamps scrollTop to the current
    // height, so keep setting it (up to ~1s) until it sticks.
    let frames = 0;
    let id;
    const restore = () => {
      main.scrollTop = top;
      if (main.scrollTop < top - 1 && frames++ < 60) id = requestAnimationFrame(restore);
    };
    restore();

    const save = () => saved.current.set(pathname, main.scrollTop);
    // A finger on the page means the user has taken over; stop restoring.
    const stop = () => cancelAnimationFrame(id);
    main.addEventListener("scroll", save, { passive: true });
    main.addEventListener("touchstart", stop, { passive: true });
    return () => {
      stop();
      main.removeEventListener("scroll", save);
      main.removeEventListener("touchstart", stop);
    };
  }, [pathname]);

  // Tapping the tab you are already on scrolls back to the top (iOS and Android both do this).
  const toTop = useCallback(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ref.current?.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }, []);

  return [ref, toTop];
};

export default useTabScroll;
