import { useEffect, useLayoutEffect, useRef } from "react";

// Phones only (below md): the phone's Back button (or the iOS back swipe) closes
// what is open, one level at a time, as in a native app. `depth` is how many
// levels are open (0 = none); each level gets a history entry with the same URL,
// and Back calls `onBack` for the innermost one. Closing from the UI removes the
// entries again, so Back never has to be pressed twice. Desktop never pushes.
const PHONE = "(max-width: 767.98px)";

const useBackClose = (depth, onBack) => {
  const pushed = useRef(0);
  const ignore = useRef(0);
  const trim = useRef(null);
  const onBackRef = useRef(onBack);
  useLayoutEffect(() => {
    onBackRef.current = onBack;
  });

  useEffect(() => {
    const target = window.matchMedia(PHONE).matches ? depth : Math.min(depth, pushed.current);
    while (pushed.current < target) {
      // Keep the router's state so it sees the same location.
      window.history.pushState(window.history.state, "");
      pushed.current += 1;
    }
    if (pushed.current > target) {
      ignore.current += 1;
      window.history.go(target - pushed.current);
      pushed.current = target;
    }
  }, [depth]);

  useEffect(() => {
    const onPop = () => {
      if (ignore.current > 0) {
        ignore.current -= 1;
        return;
      }
      if (pushed.current === 0) return;
      pushed.current -= 1;
      onBackRef.current?.();
    };
    window.addEventListener("popstate", onPop);
    clearTimeout(trim.current);
    return () => {
      window.removeEventListener("popstate", onPop);
      // Closed from the UI: drop our entries. Deferred so StrictMode's test
      // remount (same refs) cancels it instead of losing the entries.
      trim.current = setTimeout(() => {
        if (pushed.current > 0) window.history.go(-pushed.current);
        pushed.current = 0;
      });
    };
  }, []);
};

export default useBackClose;
