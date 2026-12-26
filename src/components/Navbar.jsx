import { useLocation } from "react-router-dom";
import { FiMenu } from "react-icons/fi";

const PAGES = {
  dashboard: ["Dashboard", "Clicks, recorded replies and who needs a nudge."],
  send_mail: ["Send emails", "Write, schedule and review your outreach."],
  drafts: ["Drafts", "Reusable templates for your applications."],
  followups: ["Follow-ups", "Applications with no reply recorded after 7 days."],
  contacts: ["Contacts", "Recruiters and people you reach out to."],
  settings: ["Settings", "Connected Gmail accounts and permissions."],
};

const Navbar = ({ onMenu }) => {
  const { pathname } = useLocation();
  const [title, sub] = PAGES[pathname.split("/")[1]] || PAGES.dashboard;

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-paper px-4 md:px-7">
      {/* Below md the sidebar is a drawer. */}
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="-ml-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-2 hover:bg-paper-2 hover:text-ink md:hidden"
      >
        <FiMenu size={17} />
      </button>
      <div className="mx-auto flex w-full min-w-0 max-w-[1280px] items-baseline gap-3">
        <h1 className="whitespace-nowrap text-[16px] font-semibold tracking-[-0.01em] text-ink">
          {title}
        </h1>
        <p className="truncate text-[13px] text-ink-3">{sub}</p>
      </div>
    </header>
  );
};

export default Navbar;
