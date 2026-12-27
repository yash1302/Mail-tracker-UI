import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Postmark } from "../components/common/Logo.jsx";
import { isAppLike } from "./appLike.js";

const OAuthSuccess = () => {
  const navigate = useNavigate();

  // Phones and the home-screen app: replace, since this page only hands the token over.
  // Left in history, Back from the dashboard (the only Back in the home-screen app) would
  // land here and bounce forward. Desktop keeps its old history, as before.
  useEffect(() => {
    const replace = isAppLike();
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const refreshToken = params.get("refreshToken");

    if (token) {
      localStorage.setItem("token", token);
      localStorage.setItem("refreshToken", refreshToken);
      navigate("/dashboard", { replace });
    } else {
      navigate("/login", { replace });
    }
  }, [navigate]);

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3 bg-paper">
      <Postmark size={36} className="animate-pulse text-stamp" />
      <p className="text-[13px] text-ink-3">Signing you in…</p>
    </div>
  );
};

export default OAuthSuccess;
