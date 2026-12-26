import { NavLink, useLocation } from "react-router-dom";
import useTyping from "../../hooks/useTyping.js";
import { MENU } from "./menu.js";

// Phone navigation (below md), as native iOS and Android apps do it: the five
// sections at the thumb, Settings behind the avatar in the navbar.
// Not position:fixed: it is the last row of MainLayout's h-dvh column, so it can
// never cover the end of a page or the compose form. Hidden while a text field
// has focus, as native apps do when the keyboard is up; otherwise
// interactive-widget=resizes-content would lift it on top of the keyboard.
const TabBar = ({ onReselect }) => {
  const typing = useTyping();
  const { pathname } = useLocation();
  if (typing) return null;

  return (
    <nav
      aria-label="Main"
      data-tabbar=""
      className="flex shrink-0 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {MENU.map(({ label, short, to, Icon }) => (
        <NavLink
          key={to}
          to={to}
          aria-label={label}
          // Tapping the open tab again scrolls it back to the top, as native tab bars do.
          onClick={() => pathname === to && onReselect?.()}
          className="flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1"
        >
          {({ isActive }) => (
            <>
              <span
                className={`flex h-7 w-14 items-center justify-center rounded-full transition-colors duration-150 motion-reduce:transition-none ${
                  isActive ? "bg-stamp-tint text-stamp" : "text-ink-3"
                }`}
              >
                <Icon size={18} aria-hidden="true" />
              </span>
              <span
                aria-hidden="true"
                className={`max-w-full truncate px-0.5 text-[11px] leading-none ${
                  isActive ? "font-semibold text-ink" : "text-ink-3"
                }`}
              >
                {short}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};

export default TabBar;
