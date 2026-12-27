import { NavLink } from "react-router-dom";
import { FiSettings } from "react-icons/fi";
import { MENU } from "./menu.js";
import { Postmark } from "../common/Logo.jsx";
import UserProfile from "./UserProfile.jsx";

// Two widths: full (lg and up) and an icon rail (md to lg). Below md it is
// hidden: phones get the bottom tab bar (TabBar.jsx) instead. Labels stay
// readable to screen readers in the rail; the icons carry a title.
const RAIL_HIDDEN = "md:max-lg:sr-only";

const SidebarLink = ({ to, label, Icon }) => (
  <NavLink
    to={to}
    title={label}
    className={({ isActive }) =>
      `group flex h-8 items-center gap-2.5 rounded-md border px-2.5 text-[13px] transition-colors md:max-lg:justify-center md:max-lg:px-0 ${
        isActive
          ? "border-line bg-surface font-medium text-ink shadow-[0_1px_0_rgb(23_23_26/0.04)]"
          : "border-transparent text-ink-2 hover:bg-paper-2 hover:text-ink"
      }`
    }
  >
    {({ isActive }) => (
      <>
        <Icon size={15} className={`shrink-0 ${isActive ? "text-stamp" : "text-ink-3 group-hover:text-ink-2"}`} />
        <span className={`truncate ${RAIL_HIDDEN}`}>{label}</span>
      </>
    )}
  </NavLink>
);

const Sidebar = () => (
  // h-full, not h-dvh: the shell (MainLayout) pads the notch and home bar, so the
  // sidebar takes the height inside that padding and its last button stays reachable.
  <aside className="sticky top-0 hidden h-full w-14 shrink-0 flex-col border-r border-line bg-paper md:flex lg:w-[232px]">
    <div className="flex h-14 items-center justify-between px-4 md:max-lg:justify-center md:max-lg:px-0">
      <span className="inline-flex items-center gap-2" title="Mail Tracker">
        <Postmark size={26} className="shrink-0 text-stamp" />
        <span className={`text-[15px] font-semibold tracking-[-0.01em] text-ink ${RAIL_HIDDEN}`}>
          Mail Tracker
        </span>
      </span>
    </div>

    <nav className="flex-1 overflow-y-auto overscroll-contain px-3 pt-3 md:max-lg:px-2">
      <p className={`label-caps px-2.5 pb-2 ${RAIL_HIDDEN}`}>Workspace</p>
      <div className="flex flex-col gap-0.5">
        {MENU.map((item) => (
          <SidebarLink key={item.to} {...item} />
        ))}
      </div>
    </nav>

    <div className="flex flex-col gap-1 border-t border-line p-3 md:max-lg:px-2">
      <SidebarLink to="/settings" label="Settings" Icon={FiSettings} />
      <UserProfile />
    </div>
  </aside>
);

export default Sidebar;
