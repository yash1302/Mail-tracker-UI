import { NavLink } from "react-router-dom";
import { FiSend, FiClock, FiGrid, FiFileText, FiSettings, FiUsers, FiX } from "react-icons/fi";
import { Postmark } from "../common/Logo.jsx";
import UserProfile from "./UserProfile.jsx";

const MENU = [
  { label: "Dashboard", to: "/dashboard", Icon: FiGrid },
  { label: "Send emails", to: "/send_mail", Icon: FiSend },
  { label: "Drafts", to: "/drafts", Icon: FiFileText },
  { label: "Follow-ups", to: "/followups", Icon: FiClock },
  { label: "Contacts", to: "/contacts", Icon: FiUsers },
];

// Three widths: full (lg and up), an icon rail (md to lg), and below md a
// drawer opened from the navbar. Labels stay readable to screen readers in
// the rail; the icons carry a title.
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

const Sidebar = ({ open = false, onClose }) => (
  <aside
    className={`fixed inset-y-0 left-0 z-40 flex h-dvh w-[232px] shrink-0 flex-col border-r border-line bg-paper transition-transform md:sticky md:top-0 md:z-auto md:w-14 md:translate-x-0 lg:w-[232px] ${
      open ? "translate-x-0 shadow-[0_24px_64px_rgb(23_23_26/0.18)]" : "-translate-x-full"
    }`}
  >
    <div className="flex h-14 items-center justify-between px-4 md:max-lg:justify-center md:max-lg:px-0">
      <span className="inline-flex items-center gap-2" title="Mail Tracker">
        <Postmark size={26} className="shrink-0 text-stamp" />
        <span className={`text-[15px] font-semibold tracking-[-0.01em] text-ink ${RAIL_HIDDEN}`}>
          Mail Tracker
        </span>
      </span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close menu"
        className="flex h-7 w-7 items-center justify-center rounded-md text-ink-3 hover:bg-paper-2 hover:text-ink md:hidden"
      >
        <FiX size={15} />
      </button>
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
