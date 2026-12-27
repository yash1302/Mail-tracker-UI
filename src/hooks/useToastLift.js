import { useEffect } from "react";

// Phones: while a card is fixed to the bottom (the demo tour, "Liking what you
// see?"), toasts sit just above it, as snackbars sit above a bottom sheet,
// instead of covering its buttons for their 3.5s. Writes the card's distance
// from the bottom of the screen to --toast-lift, which index.css reads while a
// [data-demo-card] is on screen. Desktop never reads it.
// `card` changes whenever a different card element mounts (e.g. the tour step).
const useToastLift = (ref, card) => {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const update = () => {
      // offsetTop ignores the card's rise animation (a transform).
      if (el.getClientRects().length) {
        root.style.setProperty("--toast-lift", `${window.innerHeight - el.offsetTop}px`);
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      root.style.removeProperty("--toast-lift");
    };
  }, [ref, card]);
};

export default useToastLift;
