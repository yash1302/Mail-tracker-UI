// Layout 3, "Home list + push": the iOS Mail / Settings model. Home is a
// grouped list of every section; a section slides in over it with a back
// button, and no navigation chrome stays on screen. Prototype only (dev).
import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiChevronLeft, FiChevronRight, FiEdit2 } from "react-icons/fi";
import { userContext } from "../../context/userContext.js";
import Avatar from "../../components/common/Avatar.jsx";
import Badge from "../../components/common/Badge.jsx";
import { PAGES, SETTINGS, useCurrentPage, useProtoLink } from "./shared.js";

const Row = ({ to, label, sub, Icon }) => (
  <Link to={to} className="flex min-h-[60px] items-center gap-3 px-4 py-2.5">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-stamp-tint text-stamp">
      <Icon size={17} />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-[15px] font-medium text-ink">{label}</span>
      <span className="block truncate text-[12.5px] text-ink-3">{sub}</span>
    </span>
    <FiChevronRight size={18} aria-hidden="true" className="shrink-0 text-ink-3" />
  </Link>
);

const Group = ({ children }) => (
  <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">{children}</div>
);

const Home = () => {
  const { userName, accounts, demoMode } = useContext(userContext);
  const link = useProtoLink();
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3 px-1">
        <Avatar name={userName} size="lg" className="rounded-full" />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-[15px] font-semibold text-ink">{userName || "You"}</p>
            {demoMode && <Badge tone="accent">Demo</Badge>}
          </div>
          {accounts?.[0]?.email && <p className="truncate font-mono text-[11px] text-ink-3">{accounts[0].email}</p>}
        </div>
      </div>
      <Group>
        {PAGES.map(([slug, label, , sub, Icon]) => (
          <Row key={slug} to={link(slug)} label={label} sub={sub} Icon={Icon} />
        ))}
      </Group>
      <Group>
        <Row to={link(SETTINGS[0])} label={SETTINGS[1]} sub={SETTINGS[3]} Icon={SETTINGS[4]} />
      </Group>
    </div>
  );
};

const HubShell = ({ children }) => {
  const link = useProtoLink();
  const navigate = useNavigate();
  const page = useCurrentPage();

  // Back returns to the list where it was; opened from a deep link, it goes to Home.
  const back = () => (history.state?.idx > 0 ? navigate(-1) : navigate(link(null), { replace: true }));

  return (
    <div className="flex h-dvh flex-col bg-paper">
      <header className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-line bg-paper px-2">
        {page ? (
          <button
            type="button"
            onClick={back}
            className="flex h-11 items-center gap-0.5 justify-self-start pr-2 text-[15px] text-stamp"
          >
            <FiChevronLeft size={22} />
            Home
          </button>
        ) : (
          <span />
        )}
        <h1 className="truncate text-[17px] font-semibold tracking-[-0.01em] text-ink">
          {page ? page[1] : "Mail Tracker"}
        </h1>
        {page ? (
          <span />
        ) : (
          <Link
            to={link("send_mail")}
            className="flex h-11 items-center gap-1.5 justify-self-end px-2 text-[15px] font-semibold text-stamp"
          >
            <FiEdit2 size={16} />
            Compose
          </Link>
        )}
      </header>

      {/* Keyed by page so each push re-runs the slide-in. */}
      <main
        key={page?.[0] || "home"}
        className="proto-push flex-1 overflow-y-auto overscroll-contain px-4 py-5"
      >
        {page ? children : <Home />}
      </main>
    </div>
  );
};

export default HubShell;
