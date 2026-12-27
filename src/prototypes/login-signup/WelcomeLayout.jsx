// Layout 2 "Welcome": a native app's welcome screen. The brand story (the
// desktop side panel phones never see) fills the top; the actions sit at the
// bottom in thumb reach. Email sign-in is a bottom sheet; Back closes it.
import { useState } from "react";
import { FiCheck, FiChevronLeft, FiMail } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { Postmark } from "../../components/common/Logo.jsx";
import Button from "../../components/common/Button.jsx";
import useBackClose from "../../hooks/useBackClose.js";
import {
  EmailField,
  FormError,
  GoogleButton,
  LegalLine,
  PasswordField,
  SwitchLine,
} from "./parts.jsx";
import { BENEFITS, POINTS, fakeDemo, fakeForgot, useFakeSignIn, useScreen } from "./shared.js";

const EmailSheet = ({ onClose }) => {
  const form = useFakeSignIn();
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="proto-scrim absolute inset-0 bg-black/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="proto-sheet-title"
        className="proto-sheet relative max-h-[92dvh] overflow-y-auto rounded-t-2xl bg-surface px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-2"
      >
        <div className="mx-auto mb-2 h-1 w-9 rounded-full bg-line-strong" aria-hidden="true" />
        <div className="flex items-center justify-between">
          <h2 id="proto-sheet-title" className="text-[19px] font-semibold tracking-[-0.01em] text-ink">
            Sign in with email
          </h2>
          <button type="button" onClick={onClose} className="-mr-2 flex h-11 items-center px-2 text-[15px] text-ink-2">
            Cancel
          </button>
        </div>
        <form onSubmit={form.submit} noValidate className="mt-4 flex flex-col gap-4">
          <EmailField form={form} autoFocus />
          <PasswordField form={form} />
          <FormError error={form.error} />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={form.loading}
            className="h-12 w-full justify-center text-[15px]"
          >
            {form.loading ? "Signing in" : "Sign in"}
          </Button>
          <button
            type="button"
            onClick={fakeForgot}
            className="mx-auto flex h-11 items-center px-2 text-[14px] text-ink-2 underline decoration-line-strong underline-offset-4"
          >
            Forgot password?
          </button>
        </form>
      </div>
    </div>
  );
};

const WelcomeLayout = () => {
  const [screen, go] = useScreen();
  const navigate = useNavigate();
  const [sheet, setSheet] = useState(false);
  useBackClose(sheet ? 1 : 0, () => setSheet(false));
  const login = screen === "login";

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <section className="relative flex flex-col bg-ink px-6 pb-7 pt-2 text-white">
        <div className="flex h-14 items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="-ml-3 flex h-11 items-center gap-1 rounded-md px-2.5 text-[15px] text-white/75"
          >
            <FiChevronLeft size={20} /> Back
          </button>
          <Postmark size={30} className="text-stamp" />
        </div>
        <p className="mt-4 text-[26px] font-semibold leading-tight tracking-[-0.02em]">
          Your job search,
          <br />
          in one ledger.
        </p>
        <ul className="mt-5 flex flex-col border-t border-white/15 [@media(max-height:700px)]:hidden">
          {POINTS.map((point, i) => (
            <li key={point} className="flex gap-4 border-b border-white/15 py-3 text-[14px] leading-relaxed text-white/75">
              <span className="pt-0.5 font-mono text-[11.5px] text-white/45">{String(i + 1).padStart(2, "0")}</span>
              {point}
            </li>
          ))}
        </ul>
      </section>

      <main key={screen} className="flex flex-1 animate-rise flex-col px-6 pb-[max(24px,env(safe-area-inset-bottom))] pt-6">
        <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ink">
          {login ? "Welcome back" : "Get started, free"}
        </h1>
        <p className="mt-1 text-[14.5px] text-ink-3">
          {login ? "Sign in to continue to Mail Tracker." : "No password to remember. Instant access."}
        </p>

        <div className="mt-auto flex flex-col gap-3 pt-6">
          <GoogleButton />
          {login ? (
            <Button
              variant="secondary"
              size="lg"
              icon={FiMail}
              onClick={() => setSheet(true)}
              className="h-12 w-full justify-center text-[15px]"
            >
              Sign in with email
            </Button>
          ) : (
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 py-1">
              {BENEFITS.slice(1).map((b) => (
                <li key={b} className="flex items-center gap-1.5 text-[12.5px] text-ink-3">
                  <FiCheck size={13} className="text-ok" />
                  {b}
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={fakeDemo}
            className="flex h-11 items-center justify-center text-[14px] font-medium text-ink-2"
          >
            Explore the demo first
          </button>
          <SwitchLine screen={screen} go={go} className="text-center" />
          <LegalLine className="text-center" />
        </div>
      </main>

      {sheet && <EmailSheet onClose={() => setSheet(false)} />}
    </div>
  );
};

export default WelcomeLayout;
