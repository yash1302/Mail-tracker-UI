import { NavLink } from "react-router-dom";
import { FiSend, FiClock, FiGrid, FiFileText, FiSettings, FiUsers } from "react-icons/fi";
import Logo from "../common/Logo.jsx";
import UserProfile from "./UserProfile.jsx";

const MENU = [
  { label: "Dashboard", to: "/dashboard", Icon: FiGrid },
  { label: "Send emails", to: "/send_mail", Icon: FiSend },
  { label: "Drafts", to: "/drafts", Icon: FiFileText },
  { label: "Follow-ups", to: "/followups", Icon: FiClock },
  { label: "Contacts", to: "/contacts", Icon: FiUsers },
];

const SidebarLink = ({ to, label, Icon }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `group flex h-8 items-center gap-2.5 rounded-md border px-2.5 text-[13px] transition-colors ${
        isActive
          ? "border-line bg-surface font-medium text-ink shadow-[0_1px_0_rgb(23_23_26/0.04)]"
          : "border-transparent text-ink-2 hover:bg-paper-2 hover:text-ink"
      }`
    }
  >
    {({ isActive }) => (
      <>
        <Icon size={15} className={isActive ? "text-stamp" : "text-ink-3 group-hover:text-ink-2"} />
        {label}
      </>
    )}
  </NavLink>
);

const Sidebar = () => (
  <aside className="sticky top-0 flex h-screen w-[232px] shrink-0 flex-col border-r border-line bg-paper">
    <div className="flex h-14 items-center px-4">
      <Logo />
    </div>

    <nav className="flex-1 overflow-y-auto px-3 pt-3">
      <p className="label-caps px-2.5 pb-2">Workspace</p>
      <div className="flex flex-col gap-0.5">
        {MENU.map((item) => (
          <SidebarLink key={item.to} {...item} />
        ))}
      </div>
    </nav>

    <div className="flex flex-col gap-1 border-t border-line p-3">
      <SidebarLink to="/settings" label="Settings" Icon={FiSettings} />
      <UserProfile />
    </div>
  </aside>
);

export default Sidebar;
