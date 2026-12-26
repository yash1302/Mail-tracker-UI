import { FcGoogle } from "react-icons/fc";
import { FiCheck } from "react-icons/fi";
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

  const handleGoogleAuth = () => {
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
      <p className="mt-1.5 text-[14px] text-ink-3">
        Sign in with your Google account to use Mail Tracker.
      </p>

      <button
        type="button"
        onClick={handleGoogleAuth}
        className="mt-8 flex h-11 w-full items-center justify-center gap-2.5 rounded-md border border-line-strong bg-surface text-[14px] font-medium text-ink transition-colors hover:bg-paper"
      >
        <FcGoogle size={19} />
        Continue with Google
      </button>

      <p className="mt-3 text-center text-[12px] text-ink-3">
        We only use your Google account for secure authentication. No passwords required.
      </p>

      <ul className="mt-8 flex flex-col gap-2.5 border-t border-line pt-6">
        {BENEFITS.map((benefit) => (
          <li key={benefit} className="flex items-center gap-2.5 text-[13px] text-ink-2">
            <FiCheck size={14} className="shrink-0 text-ok" />
            {benefit}
          </li>
        ))}
      </ul>
    </AuthLayout>
  );
};

export default SignupPage;
