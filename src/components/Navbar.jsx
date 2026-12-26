import { useContext } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FiUser } from "react-icons/fi";
import { userContext } from "../context/userContext.js";
import Avatar from "./common/Avatar.jsx";

const PAGES = {
  dashboard: ["Dashboard", "Clicks, recorded replies and who needs a nudge."],
  send_mail: ["Send emails", "Write, schedule and review your outreach."],
  drafts: ["Drafts", "Reusable templates for your applications."],
  followups: ["Follow-ups", "Applications with no reply recorded after 7 days."],
  contacts: ["Contacts", "Recruiters and people you reach out to."],
  settings: ["Settings", "Connected Gmail accounts and permissions."],
};

const Navbar = () => {
  const { pathname } = useLocation();
  const { userName } = useContext(userContext);
  const [title, sub] = PAGES[pathname.split("/")[1]] || PAGES.dashboard;

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-paper px-4 md:px-7">
      <div className="mx-auto flex w-full min-w-0 max-w-[1280px] items-baseline gap-3">
        {/* Phones show the title alone, at the native 17px: the subtitle is cut to a few words there. */}
        <h1 className="truncate text-[17px] font-semibold tracking-[-0.01em] text-ink md:overflow-visible md:whitespace-nowrap md:text-[16px]">
          {title}
        </h1>
        <p className="hidden truncate text-[13px] text-ink-3 md:block">{sub}</p>
      </div>
      {/* Below md, Settings and the account live behind the avatar; the tab bar
          (TabBar.jsx) has room for the five sections only. */}
      <NavLink
        to="/settings"
        aria-label="Settings and account"
        className={({ isActive }) =>
          `-mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full md:hidden ${
            isActive ? "[&>span]:border-stamp [&>span]:text-stamp" : ""
          }`
        }
      >
        <Avatar
          name={userName}
          size="md"
          className="rounded-full!"
          // No name (a token without one): a person, as native apps show, not "?".
          fallback={<FiUser size={15} aria-hidden="true" />}
        />
      </NavLink>
    </header>
  );
};

export default Navbar;
