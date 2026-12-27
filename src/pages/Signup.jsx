import { FcGoogle } from "react-icons/fc";
import { useEffect, useState } from "react";
import { FiCheck, FiLoader } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.jsx";
import Badge from "../components/common/Badge.jsx";

const BENEFITS = [
  "No password to remember",
  "Secure authentication via Google",
  "Instant access to all features",
];

const SignupPage = () => {
  const navigate = useNavigate();
  const [redirecting, setRedirecting] = useState(false);

  // Coming back from Google with the Back button restores this page from the
  // back/forward cache, so clear the busy state then.
  useEffect(() => {
    const reset = (event) => event.persisted && setRedirecting(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const handleGoogleAuth = () => {
    setRedirecting(true);
    window.location.href = `${import.meta.env.VITE_BACKEND_URL}api/auth/googleSignin`;
  };

  return (
    <AuthLayout onBack={() => navigate("/")}>
      <Badge tone="ok" icon={FiCheck}>
        Free forever
      </Badge>
      <h1 className="mt-4 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ink">
        Get started
      </h1>
      <p className="mt-1.5 text-[14px] text-ink-3 max-md:text-[15px] max-md:leading-snug">
        Sign in with your Google account to use Mail Tracker.
      </p>

      <button
        type="button"
        onClick={handleGoogleAuth}
        disabled={redirecting}
        aria-busy={redirecting || undefined}
        className="mt-8 flex h-11 w-full items-center justify-center gap-2.5 rounded-md border border-line-strong bg-surface text-[14px] font-medium text-ink transition-colors hover:bg-paper max-md:mt-7 max-md:h-12 max-md:gap-3 max-md:border-[#747775] max-md:bg-white max-md:text-[15px] max-md:text-[#1F1F1F]"
      >
        {/* Phones show a spinner while Google's page loads; desktop keeps the logo. */}
        <FcGoogle size={19} className={`max-md:h-5 max-md:w-5 ${redirecting ? "max-md:hidden" : ""}`} />
        {redirecting && <FiLoader size={20} className="animate-spin text-ink-3 md:hidden" />}
        Continue with Google
      </button>

      <p className="mt-3 text-center text-[12px] text-ink-3 max-md:text-[12.5px] max-md:leading-relaxed">
        We only use your Google account for secure authentication. No passwords required.
      </p>

      <ul className="mt-8 flex flex-col gap-2.5 border-t border-line pt-6 max-md:mt-6 max-md:gap-3 max-md:pt-5">
        {BENEFITS.map((benefit) => (
          <li key={benefit} className="flex items-center gap-2.5 text-[13px] text-ink-2 max-md:gap-3 max-md:text-[14px]">
            <FiCheck size={14} className="shrink-0 text-ok max-md:h-4 max-md:w-4" />
            {benefit}
          </li>
        ))}
      </ul>

      {/* Phones get a way to the sign-in screen (desktop shows none; unchanged). */}
      <p className="mt-6 text-center text-[14px] text-ink-3 md:hidden">
        Have an account?{" "}
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="-my-3 inline-flex h-11 items-center font-medium text-ink underline decoration-stamp decoration-2 underline-offset-4"
        >
          Sign in
        </button>
      </p>
    </AuthLayout>
  );
};

export default SignupPage;
