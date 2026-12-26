import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Postmark } from "../components/common/Logo.jsx";

const OAuthSuccess = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const refreshToken = params.get("refreshToken");

    if (token) {
      localStorage.setItem("token", token);
      localStorage.setItem("refreshToken", refreshToken);
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-paper">
      <Postmark size={36} className="animate-pulse text-stamp" />
      <p className="text-[13px] text-ink-3">Signing you in…</p>
    </div>
  );
};

export default OAuthSuccess;
