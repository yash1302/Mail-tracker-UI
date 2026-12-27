import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiMoreHorizontal } from "react-icons/fi";

// Overflow menu (WAI-ARIA menu button). Fixed-positioned so a scrolling
// parent never clips it, and rendered in <body>: inside a dialog the dialog's
// animation makes "fixed" count from the dialog, which put the menu out of sight.
// triggerClassName adds to the trigger (e.g. a larger phone hit area); it never replaces its look.
const Menu = ({ label = "More actions", items, disabled = false, triggerClassName = "" }) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  useLayoutEffect(() => {
    if (!open) return;
    const r = triggerRef.current.getBoundingClientRect();
    const below = window.innerHeight - r.bottom > 120;
    setPos({
      right: window.innerWidth - r.right,
      ...(below ? { top: r.bottom + 4 } : { bottom: window.innerHeight - r.top + 4 }),
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector('[role="menuitem"]')?.focus();

    const onPointer = (e) => {
      if (!menuRef.current?.contains(e.target) && !triggerRef.current?.contains(e.target)) {
        close(false);
      }
    };
    const onScroll = () => close(false);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", onScroll);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open, pos]);

  const onMenuKey = (e) => {
    const nodes = [...menuRef.current.querySelectorAll('[role="menuitem"]')];
    const i = nodes.indexOf(document.activeElement);
    if (e.key === "ArrowDown") nodes[(i + 1) % nodes.length].focus();
    else if (e.key === "ArrowUp") nodes[(i - 1 + nodes.length) % nodes.length].focus();
    else if (e.key === "Home") nodes[0].focus();
    else if (e.key === "End") nodes.at(-1).focus();
    else if (e.key === "Escape") close();
    else if (e.key === "Tab") close(false);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={`flex h-9 w-9 shrink-0 items-center md:h-7 md:w-7 justify-center rounded-md border border-line bg-surface text-ink-3 transition-colors hover:border-line-strong hover:text-ink disabled:pointer-events-none disabled:opacity-45 ${triggerClassName}`}
      >
        <FiMoreHorizontal size={14} />
      </button>

      {open && pos && createPortal(
        <div
          ref={menuRef}
          role="menu"
          aria-label={label}
          onKeyDown={onMenuKey}
          style={pos}
          className="fixed z-50 min-w-[180px] rounded-md border border-line bg-surface p-1 shadow-[0_8px_24px_rgb(23_23_26/0.12)]"
        >
          {items.map(({ label: text, icon: Icon, onSelect, tone }) => (
            <button
              key={text}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                close();
                onSelect();
              }}
              className={`flex h-11 w-full items-center md:h-8 gap-2 rounded px-2 text-left text-[13px] outline-none hover:bg-paper-2 focus-visible:bg-paper-2 ${
                tone === "bad" ? "text-bad" : "text-ink"
              }`}
            >
              {Icon && <Icon size={13} className="shrink-0 text-ink-3" />}
              {text}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </>
  );
};

export default Menu;
