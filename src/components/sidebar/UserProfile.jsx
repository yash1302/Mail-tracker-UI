import { useContext } from "react";
import { FiLogOut } from "react-icons/fi";
import { userContext } from "../../context/userContext.js";
import Avatar from "../common/Avatar.jsx";
import Badge from "../common/Badge.jsx";
import useLogout from "../../hooks/useLogout.js";

const UserProfile = () => {
  const { userName, accounts, demoMode } = useContext(userContext);
  const handleLogout = useLogout();

  return (
    <div className="mt-1 flex items-center gap-2.5 rounded-md px-1.5 py-1.5 md:max-lg:flex-col md:max-lg:px-0">
      <Avatar name={userName} size="sm" />
      <div className="min-w-0 flex-1 md:max-lg:sr-only">
        <div className="flex items-center gap-1.5">
          <p className="truncate text-[13px] font-medium text-ink" title={userName}>
            {userName || "You"}
          </p>
          {demoMode && <Badge tone="accent">Demo</Badge>}
        </div>
        {accounts?.[0]?.email && (
          <p className="truncate font-mono text-[10.5px] text-ink-3" title={accounts[0].email}>
            {accounts[0].email}
          </p>
        )}
      </div>
      <button
        onClick={handleLogout}
        aria-label={demoMode ? "Exit demo" : "Log out"}
        title={demoMode ? "Exit demo" : "Log out"}
        className="flex h-7 w-7 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-paper-2 hover:text-bad"
      >
        <FiLogOut size={14} />
      </button>
    </div>
  );
};

export default UserProfile;
