import { useContext } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { userContext } from "../context/userContext.js";
import Sidebar from "../components/sidebar/Sidebar.jsx";
import Navbar from "../components/Navbar.jsx";
import RequireGmail from "../utils/RequireGmail.jsx";

const MainLayout = () => {
  const { accounts } = useContext(userContext);
  const { pathname } = useLocation();
  const needsGmail = !accounts?.length && pathname !== "/settings";

  return (
    <div className="flex h-screen overflow-hidden bg-paper">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto px-7 py-6">
          {needsGmail ? <RequireGmail /> : <Outlet />}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
