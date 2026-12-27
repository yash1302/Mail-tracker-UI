// Layout 1 "Form": one top-aligned page, the web sign-in form done right for
// thumbs (GitHub / Notion style). Fields and the main button sit high, so the
// keyboard never covers them; Google sits under an "or".
import { FiCheck, FiChevronLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Logo from "../../components/common/Logo.jsx";
import Badge from "../../components/common/Badge.jsx";
import Button from "../../components/common/Button.jsx";
import {
  EmailField,
  FormError,
  GoogleButton,
  LegalLine,
  OrDivider,
  PasswordField,
  SwitchLine,
} from "./parts.jsx";
import { BENEFITS, useFakeSignIn, useScreen } from "./shared.js";

const Header = () => {
  const navigate = useNavigate();
  return (
    <header className="flex h-14 items-center justify-between px-2">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="flex h-11 items-center gap-1 rounded-md px-2.5 text-[15px] text-ink-2"
      >
        <FiChevronLeft size={20} /> Back
      </button>
      <Logo className="pr-3" />
    </header>
  );
};

const LoginBody = ({ go }) => {
  const form = useFakeSignIn();
  return (
    <>
      <div className="mb-2">
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ink">Welcome back</h1>
        <p className="mt-1.5 text-[15px] text-ink-3">Sign in to continue to Mail Tracker.</p>
      </div>

      <form onSubmit={form.submit} noValidate className="flex flex-col gap-4">
        <EmailField form={form} />
        <PasswordField form={form} forgotBesideLabel />
        <FormError error={form.error} />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={form.loading}
          className="mt-1 h-12 w-full justify-center text-[15px]"
        >
          {form.loading ? "Signing in" : "Sign in"}
        </Button>
      </form>

      <OrDivider />
      <GoogleButton />
      <SwitchLine screen="login" go={go} className="mt-2 text-center" />
    </>
  );
};

const SignupBody = ({ go }) => (
  <>
    <div className="mb-2">
      <Badge tone="ok" icon={FiCheck}>
        Free forever
      </Badge>
      <h1 className="mt-3 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ink">Get started</h1>
      <p className="mt-1.5 text-[15px] leading-snug text-ink-3">
        Sign in with your Google account to use Mail Tracker.
      </p>
    </div>
    <GoogleButton />
    <p className="text-center text-[12.5px] leading-relaxed text-ink-3">
      We only use your Google account for secure authentication. No passwords required.
    </p>
    <ul className="flex flex-col gap-3 border-t border-line pt-5">
      {BENEFITS.map((b) => (
        <li key={b} className="flex items-center gap-3 text-[14px] text-ink-2">
          <FiCheck size={16} className="shrink-0 text-ok" />
          {b}
        </li>
      ))}
    </ul>
    <SwitchLine screen="signup" go={go} className="text-center" />
  </>
);

const FormLayout = () => {
  const [screen, go] = useScreen();
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <Header />
      <main key={screen} className="flex w-full max-w-[420px] flex-1 animate-rise flex-col gap-5 px-6 pt-6 pb-8">
        {screen === "login" ? <LoginBody go={go} /> : <SignupBody go={go} />}
        <LegalLine className="mt-auto pt-6 text-center" />
      </main>
    </div>
  );
};

export default FormLayout;
