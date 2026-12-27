// Dev-only worst cases for /login, which demo mode can't reach without a real
// sign-in. Never shipped (import.meta.env.DEV), and no request leaves the page:
// the fake sign-in replaces loginUser at the same boundary and fails the way
// loginUser does (it throws the server's `message`, or a TypeError offline).
//   /login?data=worst            fills a 68-character email and a 64-character
//                                password (a password manager's longest)
//   /login?loginError=long       the server answers with a 260-character message
//   /login?loginError=word       a message holding one unbroken 90-character address
//   /login?loginError=network    no answer at all (loginUser throws a TypeError)
//   /login?loginError=empty      an answer with no message
// Open signed out (in demo mode /login redirects away).
const LONG_EMAIL = "bartholomew.fitzgerald.recruiting@northwind-industries-holdings.com";
const LONG_PASSWORD = "kX9#vQ2!mZ7$wL4@pR8%tN3^yB6&hD1*jF5(cG0)sA2-eU7+iO4=qW9~uY3|oP6";

const ERRORS = {
  long:
    "We couldn't sign you in because this account was created with Google sign-in and has no password yet. Use “Continue with Google” on the sign-up page, or ask your workspace administrator to reset your access, then try again in a few minutes.",
  word: "No account found for bartholomew.fitzgerald.recruiting.team.lead@northwind-industries-holdings-europe.example.com",
  network: new TypeError("Cannot read properties of undefined (reading 'data')"),
  empty: undefined,
};

const params = () => new URLSearchParams(window.location.search);

export const devLoginFill = () => {
  if (!import.meta.env.DEV || params().get("data") !== "worst") return null;
  return { email: LONG_EMAIL, password: LONG_PASSWORD };
};

// Returns a stand-in for loginUser, or null to use the real one.
export const devLoginUser = () => {
  if (!import.meta.env.DEV) return null;
  const key = params().get("loginError");
  if (!key || !(key in ERRORS)) return null;
  return () => new Promise((_, reject) => setTimeout(() => reject(ERRORS[key]), 600));
};
