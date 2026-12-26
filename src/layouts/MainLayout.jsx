import { useContext, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { userContext } from "../context/userContext.js";
import Sidebar from "../components/sidebar/Sidebar.jsx";
import Navbar from "../components/Navbar.jsx";
import RequireGmail from "../utils/RequireGmail.jsx";

const MainLayout = () => {
  const context = useContext(userContext);
  const { pathname } = useLocation();
  // The drawer (below md) is open only on the page it was opened from, so
  // following a link in it closes it.
  const [navOpenedOn, setNavOpenedOn] = useState(null);
  const navOpen = navOpenedOn === pathname;
  const closeNav = () => setNavOpenedOn(null);

  const needsGmail = !context.accounts?.length && pathname !== "/settings";

  return (
    // h-dvh, not h-screen: 100vh on a phone is taller than the visible area while the
    // address bar shows.
    <div className="flex h-dvh overflow-hidden bg-paper">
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
          {/* overscroll-contain: pulling past the top doesn't trigger pull-to-refresh,
              which would reload the app and drop a half-written email. */}
          <main className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 md:px-7 md:py-6">
            {/* Capped so a row's actions stay within reach of its label on wide screens. */}
            <div className="mx-auto h-full w-full max-w-[1280px]">
              {needsGmail ? <RequireGmail /> : <Outlet />}
            </div>
          </main>
        </div>
    </div>
  );
};

export default MainLayout;
