import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { userContext } from "../context/userContext.js";

// Log out, or leave demo mode. Shared by the sidebar and, on phones, Settings.
const useLogout = () => {
  const { demoMode, exitDemoMode, setAccounts } = useContext(userContext);
  const navigate = useNavigate();

  return () => {
    if (demoMode) {
      exitDemoMode();
      setAccounts([]);
      navigate("/landing");
      return;
    }
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    window.location.reload();
    navigate("/");
  };
};

export default useLogout;
