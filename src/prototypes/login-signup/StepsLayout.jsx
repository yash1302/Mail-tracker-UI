// Layout 3 "Steps": a native navigation bar (‹ Back, title, main action on
// the right, as the compose header does) and one question per page, like
// Google's own sign-in: email first, then the password slides in. Back
// returns from the password to the email.
import { useState } from "react";
import { FiCheck, FiChevronLeft, FiLoader } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Logo from "../../components/common/Logo.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import useBackClose from "../../hooks/useBackClose.js";
import {
  EmailField,
  FormError,
  GoogleButton,
  LegalLine,
  OrDivider,
  PasswordField,
  SwitchLine,
} from "./parts.jsx";
import { BENEFITS, fakeForgot, useFakeSignIn, useScreen } from "./shared.js";

const NavBar = ({ title, onBack, action }) => (
  <header className="sticky top-0 z-10 grid h-14 grid-cols-[1fr_auto_1fr] items-center border-b border-line bg-paper px-1">
    <button
      type="button"
      onClick={onBack}
      className="flex h-11 items-center gap-0.5 justify-self-start rounded-md px-2 text-[15px] text-ink-2"
    >
      <FiChevronLeft size={22} /> Back
    </button>
    <h1 className="text-[16px] font-semibold text-ink">{title}</h1>
    <div className="justify-self-end">{action}</div>
  </header>
);

const HeaderAction = ({ children, loading, ...rest }) => (
  <button
    type="submit"
    form="proto-steps-form"
    className="flex h-11 items-center gap-1.5 rounded-md px-3 text-[15px] font-semibold text-stamp disabled:opacity-45"
    disabled={loading}
    {...rest}
  >
    {loading && <FiLoader size={15} className="animate-spin" />}
    {children}
  </button>
);

const Login = ({ go }) => {
  const navigate = useNavigate();
  const form = useFakeSignIn();
  const [step, setStep] = useState(0);
  useBackClose(step, () => setStep(0));

  const onSubmit = (e) => {
    e.preventDefault();
    if (step === 0) {
      if (!form.email.trim()) return form.setError("Please enter your email.");
      form.setError("");
      setStep(1);
    } else form.submit();
  };

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <NavBar
        title={step === 0 ? "Sign in" : "Password"}
        onBack={() => (step ? setStep(0) : navigate(-1))}
        action={
          <HeaderAction loading={form.loading}>
            {step === 0 ? "Next" : form.loading ? "Signing in" : "Sign in"}
          </HeaderAction>
        }
      />
      <form id="proto-steps-form" onSubmit={onSubmit} noValidate className="flex flex-1 flex-col overflow-x-clip px-5 pt-6 pb-8">
        {step === 0 ? (
          <div key="email" className="flex flex-col gap-5 animate-rise">
            <div>
              <Logo />
              <p className="mt-4 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink">Welcome back</p>
              <p className="mt-1 text-[14.5px] text-ink-3">Sign in to continue to Mail Tracker.</p>
            </div>
            <GoogleButton />
            <OrDivider>or use your email</OrDivider>
            <EmailField form={form} />
            <FormError error={form.error} />
            <SwitchLine screen="login" go={go} />
          </div>
        ) : (
          <div key="password" className="proto-push flex flex-col gap-5">
            <div>
              <p className="text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink">Enter your password</p>
              <div className="mt-3 flex min-w-0 items-center gap-2 rounded-full border border-line bg-surface py-1 pl-3 pr-1">
                <span className="flex min-w-0 flex-1 text-[14px] text-ink-2">
                  <EmailText email={form.email} />
                </span>
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="flex h-9 shrink-0 items-center rounded-full px-3 text-[13.5px] font-medium text-ink"
                >
                  Change
                </button>
              </div>
            </div>
            <PasswordField form={form} autoFocus />
            <FormError error={form.error} />
            <button
              type="button"
              onClick={fakeForgot}
              className="-ml-2 flex h-11 items-center self-start px-2 text-[14px] text-ink-2 underline decoration-line-strong underline-offset-4"
            >
              Forgot password?
            </button>
            {/* Lets a password manager fill both fields from one prompt. */}
            <input type="email" name="email" autoComplete="username" value={form.email} readOnly hidden />
          </div>
        )}
        <LegalLine className="mt-auto pt-8" />
      </form>
    </div>
  );
};

const Signup = ({ go }) => {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <NavBar title="Create account" onBack={() => navigate(-1)} />
      <main className="flex flex-1 animate-rise flex-col gap-5 px-5 pt-6 pb-8">
        <div>
          <Logo />
          <p className="mt-4 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink">Get started, free</p>
          <p className="mt-1 text-[14.5px] text-ink-3">Sign in with your Google account to use Mail Tracker.</p>
        </div>
        <GoogleButton />
        <div>
          <p className="label-caps mb-2 px-1">Why Google</p>
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {BENEFITS.map((b) => (
              <li key={b} className="flex min-h-12 items-center gap-3 px-4 text-[14.5px] text-ink-2">
                <FiCheck size={16} className="shrink-0 text-ok" />
                {b}
              </li>
            ))}
          </ul>
        </div>
        <SwitchLine screen="signup" go={go} />
        <LegalLine className="mt-auto pt-6" />
      </main>
    </div>
  );
};

const StepsLayout = () => {
  const [screen, go] = useScreen();
  return screen === "login" ? <Login key="login" go={go} /> : <Signup key="signup" go={go} />;
};

export default StepsLayout;
