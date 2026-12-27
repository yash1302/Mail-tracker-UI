// Components shared by the three login/signup prototype layouts.
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FiEye, FiEyeOff, FiAlertCircle } from "react-icons/fi";
import { Link } from "react-router-dom";
import { Input, Label } from "../../components/common/Field.jsx";
import { fakeForgot, fakeGoogle } from "./shared.js";

// Google's light button: white fill, #747775 1px stroke, #1F1F1F text, standard G.
export const GoogleButton = ({ label = "Continue with Google", className = "" }) => (
  <button
    type="button"
    onClick={fakeGoogle}
    className={`flex h-12 w-full items-center justify-center gap-3 rounded-md border border-[#747775] bg-white text-[15px] font-medium text-[#1F1F1F] ${className}`}
  >
    <FcGoogle size={20} />
    {label}
  </button>
);

export const EmailField = ({ form, autoFocus = false }) => (
  <div>
    <Label htmlFor="proto-email">Email</Label>
    <Input
      id="proto-email"
      name="email"
      type="email"
      inputMode="email"
      autoComplete="username"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      enterKeyHint="next"
      autoFocus={autoFocus}
      value={form.email}
      onChange={(e) => form.setEmail(e.target.value)}
      placeholder="you@company.com"
      className={`h-12 text-[16px] ${form.emailErr ? "border-bad" : ""}`}
    />
  </div>
);

export const PasswordField = ({ form, forgotBesideLabel = false, autoFocus = false }) => {
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor="proto-password" className="text-[12.5px] font-medium text-ink-2">
          Password
        </label>
        {forgotBesideLabel && (
          <button
            type="button"
            onClick={fakeForgot}
            className="-my-3 -mr-2 flex h-11 items-center px-2 text-[13px] text-ink-2 underline decoration-line-strong underline-offset-4"
          >
            Forgot password?
          </button>
        )}
      </div>
      <div className="relative">
        <Input
          id="proto-password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          enterKeyHint="go"
          autoFocus={autoFocus}
          value={form.password}
          onChange={(e) => form.setPassword(e.target.value)}
          placeholder="Your password"
          className={`h-12 pr-12 text-[16px] ${form.passwordErr ? "border-bad" : ""}`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-ink-3"
        >
          {show ? <FiEyeOff size={18} /> : <FiEye size={18} />}
        </button>
      </div>
    </div>
  );
};

export const FormError = ({ error }) =>
  error ? (
    <p role="alert" className="flex items-center gap-2 rounded-md bg-bad-tint px-3 py-2.5 text-[13px] text-bad">
      <FiAlertCircle size={15} className="shrink-0" />
      {error}
    </p>
  ) : null;

export const OrDivider = ({ children = "or" }) => (
  <div className="flex items-center gap-3 text-[12.5px] text-ink-3">
    <span className="h-px flex-1 bg-line" />
    {children}
    <span className="h-px flex-1 bg-line" />
  </div>
);

// The /terms and /privacy pages already exist; these are real links.
export const LegalLine = ({ className = "" }) => (
  <p className={`text-[12px] leading-relaxed text-ink-3 ${className}`}>
    By continuing you agree to the{" "}
    <Link to="/terms" className="underline decoration-line-strong underline-offset-2">
      Terms
    </Link>{" "}
    and{" "}
    <Link to="/privacy" className="underline decoration-line-strong underline-offset-2">
      Privacy Policy
    </Link>
    .
  </p>
);

// "New here? Create a free account" with a 44px tall tap area on the link.
export const SwitchLine = ({ screen, go, className = "" }) => (
  <p className={`text-[14px] text-ink-3 ${className}`}>
    {screen === "login" ? "New here? " : "Have an account? "}
    <button
      type="button"
      onClick={() => go(screen === "login" ? "signup" : "login")}
      className="-my-3 inline-flex h-11 items-center font-medium text-ink underline decoration-stamp decoration-2 underline-offset-4"
    >
      {screen === "login" ? "Create a free account" : "Sign in"}
    </button>
  </p>
);
