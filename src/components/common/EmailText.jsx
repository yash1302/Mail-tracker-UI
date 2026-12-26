import { useLayoutEffect, useRef } from "react";

const PHONE = "(max-width: 767.98px)";

let canvas;
const textWidth = (text, el) => {
  canvas ??= document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const s = getComputedStyle(el);
  ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  return ctx.measureText(text).width;
};

// The browser puts "…" right after the last whole character that fits, so the
// unused part of the cut box (up to one character, a full cell in mono text)
// shows as a gap before the domain: "recru… @example.com". Phones only (desktop
// must not change): slide the domain left over that gap.
const useCloseGap = (localRef, domainRef, email, enabled) => {
  useLayoutEffect(() => {
    const local = localRef.current;
    const domain = domainRef.current;
    if (!enabled || !local || !domain || !window.matchMedia(PHONE).matches) return;
    const text = local.firstChild;
    const fit = () => {
      domain.style.transform = "";
      if (!text || local.scrollWidth <= local.clientWidth + 0.5) return;
      const box = local.getBoundingClientRect().width;
      const room = box - textWidth("…", local);
      const range = document.createRange();
      const widthTo = (i) => {
        range.setStart(text, 0);
        range.setEnd(text, i);
        return range.getBoundingClientRect().width;
      };
      // Largest prefix that fits next to the ellipsis.
      let lo = 0;
      let hi = text.length;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        // Strictly less: at an exact fit (the 4ch minimum box) Chrome already
        // drops a character, which left "ba… @northwind…".
        if (widthTo(mid) < room - 0.05) lo = mid;
        else hi = mid - 1;
      }
      const gap = room - widthTo(lo);
      if (gap > 0.5) domain.style.transform = `translateX(-${gap}px)`;
    };
    fit();
    // Web fonts can arrive after the first measure without resizing the box.
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(local);
    return () => ro.disconnect();
  }, [localRef, domainRef, email, enabled]);
};

// Cuts a long address in the middle, so the domain stays visible:
// "first.last+bil…@example.com". The local part gives way first; the domain
// is cut only when it can't fit on its own.
const EmailText = ({ email }) => {
  const localRef = useRef(null);
  const domainRef = useRef(null);
  const at = email.lastIndexOf("@");
  // A local part of 4 characters or fewer ("hr@…") is never cut: "h…@" says
  // nothing, so the domain gives way instead.
  const short = at <= 4;
  useCloseGap(localRef, domainRef, email, at > 0 && !short);
  // An address always reads left to right, also when it holds Arabic or Hebrew
  // ("نور.الهدى@شركة.example" was reordered around the @ and the dots).
  if (at <= 0) return <span dir="ltr" className="truncate">{email}</span>;
  return (
    <span dir="ltr" className="flex min-w-0">
      {/* Phones keep 4.5ch, not 4: in an exact 4ch box Chrome sometimes keeps
          3 characters before the "…" and sometimes 2, so the gap measure above
          guessed wrong and the domain slid over the "…" ("bar@northwind…"). */}
      <span ref={localRef} className={short ? "shrink-0" : "min-w-[4ch] truncate max-md:min-w-[4.5ch]"}>
        {email.slice(0, at)}
      </span>
      <span ref={domainRef} className={short ? "min-w-0 truncate" : "max-w-[calc(100%-4ch)] shrink-0 truncate max-md:max-w-[calc(100%-4.5ch)]"}>
        {email.slice(at)}
      </span>
    </span>
  );
};

export default EmailText;
