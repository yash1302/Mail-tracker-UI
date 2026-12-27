import { useEffect, useState } from "react";
import { getGmailAccounts } from "../utils/api.utils.js";
import { userContext } from "./userContext.js";
import { jwtDecode } from "jwt-decode";
import { demoAccount } from "../data/demoData.js";
import { useShellFixture } from "../dev/shellFixtures.js";

const ContextProvider = ({ children }) => {
  const [screen, setScreen] = useState("landing");
  const [user, setUser] = useState(null);
  const [accounts, setAccounts] = useState([]);
  // "loading" until the first fetch of a signed-in user's accounts ends, "error"
  // when it failed. Lets the phone Settings tell "none connected" from "not
  // loaded yet" or "couldn't load"; desktop doesn't read it.
  const [accountsStatus, setAccountsStatus] = useState(() =>
    localStorage.getItem("mailtracker-demo") !== "true" && localStorage.getItem("token") ? "loading" : "ready",
  );
  const [demoMode, setDemoMode] = useState(
    () => localStorage.getItem("mailtracker-demo") === "true",
  );
  const [userName, setUserName] = useState(() =>
    localStorage.getItem("mailtracker-demo") === "true" ? "Alex Demo" : "",
  );

  const enterDemoMode = () => {
    localStorage.setItem("mailtracker-demo", "true");
    setDemoMode(true);
    setUserName("Alex Demo");
  };

  const exitDemoMode = () => {
    localStorage.removeItem("mailtracker-demo");
    setDemoMode(false);
    setUserName("");
  };

  // Dev-only /break-ui data for the app shell (?shell=<state>); null otherwise.
  const devShell = useShellFixture();

  const fetchAccounts = async () => {
    // A retry after an error shows loading again; a refetch of loaded accounts doesn't.
    setAccountsStatus((s) => (s === "ready" ? s : "loading"));
    try {
      const res = await getGmailAccounts();
      const formatted = res.data.map((acc) => ({
        id: acc.userId,
        email: acc.email,
        gmailAccountId: acc._id,
        connectedAt: new Date(acc.createdAt),
        isPrimary: acc.isPrimary,
        user: acc.user,
        needsReconnect: acc.needsReconnect,
        addonLastSeenAt: acc.addonLastSeenAt,
      }));
      setAccounts(formatted);
      setAccountsStatus("ready");
    } catch (err) {
      setAccountsStatus("error");
      console.error(err);
    }
  };

  useEffect(() => {
    const init = async () => {
      if (demoMode) {
        setAccounts([demoAccount]);
        setAccountsStatus("ready");
        return;
      }

      const token = localStorage.getItem("token");

      if (token) {
        try {
          const decoded = jwtDecode(token);

          // 👇 depends on what you stored in backend
          const username = decoded.name || decoded.email;

          setUserName(username);

          await fetchAccounts();
        } catch {
          setAccountsStatus("ready");
          console.error("Invalid token");
        }
      } else {
        setAccountsStatus("ready");
      }
    };

    init();
  }, [demoMode]);

  return (
    <userContext.Provider
      value={{
        screen,
        setScreen,
        user,
        setUser,
        accounts,
        accountsStatus,
        fetchAccounts,
        userName,
        demoMode,
        enterDemoMode,
        exitDemoMode,
        setAccounts,
        ...devShell,
      }}
    >
      {children}
    </userContext.Provider>
  );
};

export default ContextProvider;
