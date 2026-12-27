import { useEffect } from "react";
import { FiX } from "react-icons/fi";

export const ModalHeader = ({ title, subtitle, onClose, children }) => (
  <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 shrink-0">
    <div className="min-w-0">
      <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
      {subtitle && <p className="mt-0.5 text-[12.5px] text-ink-3">{subtitle}</p>}
      {children}
    </div>
    {onClose && (
      <button
        onClick={onClose}
        aria-label="Close"
        className="-mr-1.5 -mt-0.5 flex h-7 w-7 shrink-0 max-md:-mr-3 max-md:-mt-2 max-md:-mb-2 max-md:h-11 max-md:w-11 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink"
      >
        <FiX size={16} />
      </button>
    )}
  </header>
);

export const ModalFooter = ({ className = "", children }) => (
  <footer
    className={`flex flex-wrap items-center justify-end gap-2 border-t border-line bg-paper px-5 py-3 shrink-0 ${className}`}
  >
    {children}
  </footer>
);

const openModals = [];

// `fullScreen`: below md the dialog fills the screen (a long task, as in a native
// app); from md up it is the same centred dialog as without it.
const Modal = ({ children, onClose, width = "540px", fullScreen = false }) => {
  useEffect(() => {
    const id = Symbol();
    openModals.push(id);
    const onKey = (e) => {
      if (e.key === "Escape" && openModals.at(-1) === id) onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      openModals.splice(openModals.indexOf(id), 1);
    };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-ink/35 ${fullScreen ? "md:p-4" : "p-4"}`}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        style={{ width }}
        className={`animate-rise flex max-w-full flex-col overflow-hidden border-line bg-surface shadow-[0_24px_64px_rgb(23_23_26/0.18)] ${
          fullScreen
            ? "h-dvh max-md:pad-safe md:h-auto md:max-h-[calc(100dvh-2rem)] md:rounded-lg md:border"
            : "max-h-[calc(100dvh-2rem)] rounded-lg border"
        }`}
      >
        {children}
      </div>
    </div>
  );
};

export default Modal;
