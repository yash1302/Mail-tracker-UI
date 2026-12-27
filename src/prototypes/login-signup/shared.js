// Shared pieces for the dev-only login/signup prototype (phone autopilot step A).
// Nothing here calls the backend: sign-in, Google and password reset only show
// a "Prototype" toast, so the picker can be flipped without an account.
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

export const BENEFITS = [
  "No password to remember",
  "Secure authentication via Google",
  "Instant access to all features",
];

export const POINTS = [
  "Send each recruiter their own personal email.",
  "See when someone clicks your resume link.",
  "Get a follow-up queue for every application with no reply recorded after 7 days.",
];

// ?screen=login|signup. Switching pushes a history entry, as the real
// navigate("/signup") does, so the phone's Back returns to the other screen.
export const useScreen = () => {
  const [params, setParams] = useSearchParams();
  const screen = params.get("screen") === "signup" ? "signup" : "login";
  const go = (next) => {
    const p = new URLSearchParams(params);
    p.set("screen", next);
    setParams(p);
  };
  return [screen, go];
};

export const fakeGoogle = () =>
  toast.info("Prototype: would open Google sign-in (no backend call).");
export const fakeForgot = () =>
  toast.info("Prototype: would open password reset. The real link does nothing today.");
export const fakeDemo = () => toast.info("Prototype: would open the demo Dashboard.");

// Same checks and copy as the real Login; the request itself is faked.
// Type "wrong" as the password to see the failed sign-in.
export const useFakeSignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = (e) => {
    e?.preventDefault();
    if (!email.trim()) return setError("Please enter your email.");
    if (!password.trim()) return setError("Please enter your password.");
    setError("");
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (password === "wrong") toast.error("Incorrect email or password.");
      else toast.info("Prototype: signed in (no backend call). Would open the Dashboard.");
    }, 900);
  };

  return {
    email,
    setEmail: (v) => (setEmail(v), setError("")),
    password,
    setPassword: (v) => (setPassword(v), setError("")),
    error,
    setError,
    loading,
    submit,
    emailErr: !!error && !email.trim(),
    passwordErr: !!error && !!email.trim() && !password.trim(),
  };
};

