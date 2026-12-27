import { useContext, useEffect, useRef, useState } from "react";
import { FiEye, FiEyeOff, FiAlertCircle } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import AuthLayout from "../layouts/AuthLayout.jsx";
import { loginUser } from "../utils/api.utils.js";
import { userContext } from "../context/userContext.js";
import Button from "../components/common/Button.jsx";
import { Input, Label } from "../components/common/Field.jsx";
import { devLoginFill, devLoginUser } from "../dev/authFixtures.js";

const PHONE = "(max-width: 767.98px)";

// loginUser throws the server's message, or a TypeError when no answer came back.
// The offline wording is phone-only; desktop keeps its original fallback text.
const failureMessage = (error, phone) => {
  if (typeof error === "string" && error.trim()) return error;
  if (phone && !navigator.onLine) return "You're offline. Check your connection and try again.";
  return "Login failed. Please try again.";
};

const Login = () => {
  const [email, setEmail] = useState(() => devLoginFill()?.email ?? "");
  const [password, setPassword] = useState(() => devLoginFill()?.password ?? "");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Which field the error is about ("email" / "password"), so only that one turns red.
  const [errorField, setErrorField] = useState(null);
  const { fetchAccounts } = useContext(userContext);
  const navigate = useNavigate();
  const passwordRef = useRef(null);
  const errorRef = useRef(null);

  // A new error can land under a phone keyboard: bring it (and Sign in) into view.
  useEffect(() => {
    if (error && window.matchMedia(PHONE).matches) errorRef.current?.scrollIntoView({ block: "nearest" });
  }, [error]);

  const onLogin = async () => {
    setLoading(true);
    try {
      const result = await (devLoginUser() ?? loginUser)({ email, password });
      localStorage.setItem("token", result.data);
      fetchAccounts();
      navigate("/");
    } catch (error) {
      // Phones show it above Sign in: a bottom toast would sit under the keyboard.
      if (window.matchMedia(PHONE).matches) setError(failureMessage(error, true));
      else toast.error(failureMessage(error, false));
    } finally {
      setLoading(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    // Put the cursor (and on phones the keyboard) where the missing value goes.
    if (!email.trim()) {
      setError("Please enter your email.");
      setErrorField("email");
      document.getElementById("email")?.focus();
      return;
    }
    if (!password.trim()) {
      setError("Please enter your password.");
      setErrorField("password");
      passwordRef.current?.focus();
      return;
    }
    setError("");
    setErrorField(null);
    onLogin();
  };

  const hasEmailErr = !!error && errorField === "email";
  const hasPasswordErr = !!error && errorField === "password";

  // Return in the email field goes to the password, like a native sign-in form.
  // If a password manager already filled it, Return signs in as before.
  const emailKeyDown = (event) => {
    if (event.key === "Enter" && !password && !event.nativeEvent.isComposing) {
      event.preventDefault();
      passwordRef.current?.focus();
    }
  };

  // Opened straight from a link there is no page to go back to, so Back goes home.
  const goBack = () => navigate(window.history.state?.idx > 0 ? -1 : "/");

  return (
    <AuthLayout onBack={goBack}>
      <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ink">
        Welcome back
      </h1>
      <p className="mt-1.5 text-[14px] text-ink-3 max-md:text-[15px]">Sign in to continue to Mail Tracker.</p>

      <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-4 max-md:mt-7">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            enterKeyHint="next"
            onKeyDown={emailKeyDown}
            aria-invalid={hasEmailErr || undefined}
            aria-describedby={hasEmailErr ? "login-error" : undefined}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            placeholder="you@company.com"
            className={`h-10 max-md:h-12 ${hasEmailErr ? "border-bad!" : ""}`}
          />
        </div>

        <div>
          {/* Phones put "Forgot password?" on the label row (saves a row above Sign in). */}
          <div className="mb-1.5 flex items-center justify-between md:hidden">
            <label htmlFor="password" className="text-[12.5px] font-medium text-ink-2">
              Password
            </label>
            <button
              type="button"
              className="-my-3 -mr-2 flex h-11 items-center px-2 text-[13px] text-ink-2 underline decoration-line-strong underline-offset-4"
            >
              Forgot password?
            </button>
          </div>
          <div className="max-md:hidden">
            <Label htmlFor="password">Password</Label>
          </div>
          <div className="relative">
            <Input
              ref={passwordRef}
              id="password"
              name="password"
              type={showPw ? "text" : "password"}
              autoComplete="current-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              aria-invalid={hasPasswordErr || undefined}
              aria-describedby={hasPasswordErr ? "login-error" : undefined}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              placeholder="Your password"
              className={`h-10 pr-10 max-md:h-12 max-md:scroll-mb-24 max-md:pr-12 ${hasPasswordErr ? "border-bad!" : ""}`}
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              // Keeps focus (and the phone keyboard) in the password field.
              onMouseDown={(e) => e.preventDefault()}
              aria-label={showPw ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink max-md:right-0.5 max-md:h-11 max-md:w-11"
            >
              {showPw ? <FiEyeOff size={15} className="max-md:h-[18px] max-md:w-[18px]" /> : <FiEye size={15} className="max-md:h-[18px] max-md:w-[18px]" />}
            </button>
          </div>
        </div>

        {error && (
          <p
            ref={errorRef}
            id="login-error"
            role="alert"
            className="flex items-center gap-2 rounded-md bg-bad-tint px-3 py-2 text-[12.5px] text-bad max-md:scroll-mb-20 max-md:items-start max-md:py-2.5 max-md:text-[13px] max-md:leading-snug"
          >
            <FiAlertCircle size={14} className="shrink-0 max-md:mt-[1.5px]" />
            <span className="min-w-0 [overflow-wrap:anywhere]">{error}</span>
          </p>
        )}

        <div className="flex justify-end max-md:hidden">
          <button
            type="button"
            className="text-[12.5px] text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink"
          >
            Forgot password?
          </button>
        </div>

        <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full justify-center max-md:mt-1 max-md:h-12 max-md:text-[15px]">
          {loading ? "Signing in" : "Sign in"}
        </Button>
      </form>

      <p className="mt-8 border-t border-line pt-6 text-[13px] text-ink-3 max-md:mt-6 max-md:border-t-0 max-md:pt-0 max-md:text-center max-md:text-[14px]">
        New here?{" "}
        <button
          type="button"
          onClick={() => navigate("/signup")}
          className="font-medium text-ink underline decoration-stamp decoration-2 underline-offset-4 max-md:-my-3 max-md:inline-flex max-md:h-11 max-md:items-center"
        >
          Create a free account
        </button>
      </p>
    </AuthLayout>
  );
};

export default Login;
