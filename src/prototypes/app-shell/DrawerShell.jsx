// Layout 2, "Drawer + Compose": the Gmail Android model. A modal navigation
// drawer behind the menu button, and an extended Compose button at the thumb
// that shrinks to an icon while you scroll down. Prototype only (dev).
import { useContext, useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { FiEdit2, FiMenu } from "react-icons/fi";
import { userContext } from "../../context/userContext.js";
import { Postmark } from "../../components/common/Logo.jsx";
import Avatar from "../../components/common/Avatar.jsx";
import Badge from "../../components/common/Badge.jsx";
import { PAGES, SETTINGS, useCurrentPage, useProtoLink, useTyping } from "./shared.js";

const EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]";

const DrawerShell = ({ children }) => {
  const { userName, accounts, demoMode } = useContext(userContext);
  const link = useProtoLink();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const page = useCurrentPage() || PAGES[0];
  const typing = useTyping();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const lastTop = useRef(0);
  const panelRef = useRef(null);

  // The phone's Back button closes the drawer: opening pushes a history entry,
  // and popstate closes it.
  useEffect(() => {
    const onPop = () => setOpen(false);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const openDrawer = () => {
    history.pushState({ ...history.state, drawer: true }, "");
    setOpen(true);
    requestAnimationFrame(() => panelRef.current?.querySelector("a")?.focus({ preventScroll: true }));
  };
  const closeDrawer = () => (history.state?.drawer ? history.back() : setOpen(false));
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Following a link replaces the drawer's history entry, so Back then goes to
  // the previous page, not to a closed drawer.
  const go = (slug) => (e) => {
    e.preventDefault();
    setOpen(false);
    navigate(link(slug), { replace: !!history.state?.drawer });
  };

  const onScroll = (e) => {
    const top = e.currentTarget.scrollTop;
    if (Math.abs(top - lastTop.current) > 6) setCompact(top > lastTop.current && top > 40);
    lastTop.current = top;
  };

  const showCompose = !typing && !pathname.endsWith("/send_mail");

  const item = ([slug, label, , , Icon]) => (
    <NavLink
      key={slug}
      to={link(slug)}
      onClick={go(slug)}
      className={({ isActive }) =>
        `flex h-12 items-center gap-3.5 rounded-full px-4 text-[15px] ${
          isActive ? "bg-stamp-tint font-semibold text-stamp-dark" : "text-ink-2"
        }`
      }
    >
      <Icon size={18} className="shrink-0" />
      <span className="truncate">{label}</span>
    </NavLink>
  );

  return (
    <div className="relative flex h-dvh flex-col bg-paper">
      <header className="flex h-14 shrink-0 items-center gap-1 border-b border-line bg-paper px-2">
        <button
          type="button"
          onClick={openDrawer}
          aria-label="Open menu"
          aria-expanded={open}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-2"
        >
          <FiMenu size={20} />
        </button>
        <h1 className="truncate text-[17px] font-semibold tracking-[-0.01em] text-ink">{page[1]}</h1>
      </header>

      <main
        onScroll={onScroll}
        className={`flex-1 overflow-y-auto overscroll-contain px-4 py-5 ${showCompose ? "pb-24" : ""}`}
      >
        {children}
      </main>

      {showCompose && (
        <button
          type="button"
          onClick={() => navigate(link("send_mail"))}
          aria-label="Compose"
          className={`absolute right-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-20 flex h-14 items-center overflow-hidden rounded-2xl bg-stamp text-white shadow-[0_6px_20px_rgb(196_57_28/0.32)] transition-[width] duration-200 ${EASE} ${
            compact ? "w-14" : "w-[132px]"
          }`}
        >
          <FiEdit2 size={19} className="ml-[18.5px] shrink-0" />
          <span
            aria-hidden="true"
            className={`ml-3 text-[15px] font-semibold whitespace-nowrap transition-opacity duration-150 ${compact ? "opacity-0" : "opacity-100"}`}
          >
            Compose
          </span>
        </button>
      )}

      <div
        aria-hidden="true"
        onClick={closeDrawer}
        className={`fixed inset-0 z-30 bg-ink/40 transition-opacity duration-300 ${EASE} motion-reduce:transition-none ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        ref={panelRef}
        aria-label="Main"
        inert={!open}
        className={`fixed inset-y-0 left-0 z-40 flex w-[min(300px,84vw)] flex-col rounded-r-2xl bg-paper pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ${EASE} motion-reduce:transition-none ${
          open ? "translate-x-0 shadow-[0_24px_64px_rgb(23_23_26/0.18)]" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center gap-2 px-5">
          <Postmark size={26} className="shrink-0 text-stamp" />
          <span className="text-[16px] font-semibold tracking-[-0.01em] text-ink">Mail Tracker</span>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain px-3">
          {PAGES.map(item)}
        </nav>
        <div className="flex flex-col gap-0.5 border-t border-line px-3 py-3">
          {item(SETTINGS)}
          <div className="mt-1 flex items-center gap-3 px-4 py-2">
            <Avatar name={userName} size="md" className="rounded-full" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[14px] font-medium text-ink">{userName || "You"}</p>
                {demoMode && <Badge tone="accent">Demo</Badge>}
              </div>
              {accounts?.[0]?.email && (
                <p className="truncate font-mono text-[11px] text-ink-3">{accounts[0].email}</p>
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default DrawerShell;
