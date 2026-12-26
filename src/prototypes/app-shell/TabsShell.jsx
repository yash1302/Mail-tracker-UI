// Layout 1, "Tab bar": iOS/Android bottom navigation. Five destinations at the
// thumb, Settings behind the avatar in the top bar. Prototype only (dev).
import { useContext } from "react";
import { Link, NavLink } from "react-router-dom";
import { userContext } from "../../context/userContext.js";
import Avatar from "../../components/common/Avatar.jsx";
import { PAGES, SETTINGS, useCurrentPage, useProtoLink, useTyping } from "./shared.js";

const TabsShell = ({ children }) => {
  const { userName } = useContext(userContext);
  const link = useProtoLink();
  const page = useCurrentPage() || PAGES[0];
  const typing = useTyping();

  return (
    <div className="flex h-dvh flex-col bg-paper">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-paper px-4">
        <h1 className="truncate text-[17px] font-semibold tracking-[-0.01em] text-ink">{page[1]}</h1>
        <Link
          to={link(SETTINGS[0])}
          aria-label="Settings and account"
          className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        >
          <Avatar name={userName} size="md" className="rounded-full" />
        </Link>
      </header>

      <main className="flex-1 overflow-y-auto overscroll-contain px-4 py-5">{children}</main>

      {/* Not position:fixed: it is the last row of the column, so it can never sit on
          top of the compose form. Hidden while typing, as native apps do when the
          keyboard is up. */}
      {!typing && (
        <nav
          aria-label="Main"
          className="flex shrink-0 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)]"
        >
          {PAGES.map(([slug, label, short, , Icon]) => (
            <NavLink
              key={slug}
              to={link(slug)}
              aria-label={label}
              className="group flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-14 items-center justify-center rounded-full transition-colors duration-150 ${
                      isActive ? "bg-stamp-tint text-stamp" : "text-ink-3"
                    }`}
                  >
                    <Icon size={18} />
                  </span>
                  <span
                    aria-hidden="true"
                    className={`truncate text-[11px] leading-none ${isActive ? "font-semibold text-ink" : "text-ink-3"}`}
                  >
                    {short}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
};

export default TabsShell;
