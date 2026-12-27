import { useContext } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { userContext } from "../context/userContext.js";
import Sidebar from "../components/sidebar/Sidebar.jsx";
import TabBar from "../components/sidebar/TabBar.jsx";
import Navbar from "../components/Navbar.jsx";
import RequireGmail from "../utils/RequireGmail.jsx";
import useTabScroll from "../hooks/useTabScroll.js";
import ShellDataToggle from "../dev/ShellDataToggle.jsx";

const MainLayout = () => {
  const context = useContext(userContext);
  const { pathname } = useLocation();
  const [mainRef, scrollToTop] = useTabScroll(pathname);

  const needsGmail = !context.accounts?.length && pathname !== "/settings";

  return (
    // h-dvh, not h-screen: 100vh on a phone is taller than the visible area while the
    // address bar shows. data-app-shell + pad-safe-shell keep the notch and the side
    // insets clear (the tab bar pads the home bar itself); env() is 0 without a notch.
    <div data-app-shell className="pad-safe-shell flex h-dvh overflow-hidden bg-paper">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Navbar />
          {/* overscroll-contain: pulling past the top doesn't trigger pull-to-refresh,
              which would reload the app and drop a half-written email. */}
          <main ref={mainRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 md:px-7 md:py-6">
            {/* Capped so a row's actions stay within reach of its label on wide screens. */}
            <div className="mx-auto h-full w-full max-w-[1280px]">
              {/* Phones: while a signed-in account's Gmail list is still loading (every
                  launch of the home-screen app), the page stays blank instead of flashing
                  "Connect a Gmail account". Desktop keeps its old behaviour. */}
              {needsGmail ? (
                <div className={context.accountsStatus === "loading" ? "max-md:hidden" : undefined}>
                  <RequireGmail />
                </div>
              ) : (
                <Outlet />
              )}
            </div>
          </main>
          <TabBar onReselect={scrollToTop} />
          {import.meta.env.DEV && <ShellDataToggle />}
        </div>
    </div>
  );
};

export default MainLayout;
