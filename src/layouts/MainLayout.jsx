import { useContext, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { userContext } from "../context/userContext.js";
import Sidebar from "../components/sidebar/Sidebar.jsx";
import Navbar from "../components/Navbar.jsx";
import RequireGmail from "../utils/RequireGmail.jsx";
import DataToggle from "../components/dev/DataToggle.jsx";
import { useFixture } from "../hooks/useFixture.js";

const MainLayout = () => {
  const context = useContext(userContext);
  const { pathname } = useLocation();
  // The drawer (below md) is open only on the page it was opened from, so
  // following a link in it closes it.
  const [navOpenedOn, setNavOpenedOn] = useState(null);
  const navOpen = navOpenedOn === pathname;
  const closeNav = () => setNavOpenedOn(null);

  // Dev fixtures (?data=worst) can replace the demo user and Gmail accounts.
  const accountFixture = useFixture("account", null);
  const value = useMemo(
    () => (context.demoMode && accountFixture ? { ...context, ...accountFixture } : context),
    [context, accountFixture],
  );
  const needsGmail = !value.accounts?.length && pathname !== "/settings";

  return (
    <userContext.Provider value={value}>
      <div className="flex h-screen overflow-hidden bg-paper">
        <Sidebar open={navOpen} onClose={closeNav} />
        {navOpen && (
          <div
            aria-hidden="true"
            onClick={closeNav}
            className="fixed inset-0 z-30 bg-ink/35 md:hidden"
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Navbar onMenu={() => setNavOpenedOn(pathname)} />
          <main className="flex-1 overflow-y-auto px-4 py-5 md:px-7 md:py-6">
            {/* Capped so a row's actions stay within reach of its label on wide screens. */}
            <div className="mx-auto h-full w-full max-w-[1280px]">
              {needsGmail ? <RequireGmail /> : <Outlet />}
            </div>
          </main>
        </div>
        {import.meta.env.DEV && <DataToggle />}
      </div>
    </userContext.Provider>
  );
};

export default MainLayout;
