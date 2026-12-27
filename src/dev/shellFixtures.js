import { useSyncExternalStore } from "react";

// Dev-only fixtures for stress-testing the app shell (/break-ui): the navbar
// avatar, the tab bar, the phone Account panel in Settings and the "connect
// Gmail" gate. They replace values in userContext, the same boundary the real
// data comes through. Chosen with ?shell=<state> and kept for the browser tab
// (sessionStorage), so switching sections keeps it. Never shipped.

export const SHELL_STATES = [
  ["demo", "Demo data"],
  // A JWT without `name` falls back to the email (ContextProvider.jsx).
  ["worst", "Email as name"],
  ["long", "Long name"],
  ["short", "One letter"],
  ["none", "No name"],
  ["nogmail", "No Gmail"],
];

const FIXTURES = {
  worst: { userName: "bartholomew.fitzgerald@northwind-industries-holdings.example.com" },
  long: { userName: "Aleksandra Wiśniewska-Kowalczyk Montgomery III" },
  short: { userName: "J" },
  none: { userName: "" },
  nogmail: { accounts: [] },
};

const KEY = "dev-shell";
const listeners = new Set();
const read = () => sessionStorage.getItem(KEY);

if (import.meta.env.DEV) {
  const fromUrl = new URLSearchParams(location.search).get("shell");
  if (fromUrl && SHELL_STATES.some(([key]) => key === fromUrl)) sessionStorage.setItem(KEY, fromUrl);
}

export const setShellState = (key) => {
  if (key) sessionStorage.setItem(KEY, key);
  else sessionStorage.removeItem(KEY);
  listeners.forEach((fn) => fn());
};

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

// The chosen state's key (null when none was chosen this tab).
export const useShellState = () =>
  useSyncExternalStore(subscribe, import.meta.env.DEV ? read : () => null);

// Values to spread over userContext's, or null.
export const useShellFixture = () => {
  const key = useShellState();
  return import.meta.env.DEV ? FIXTURES[key] ?? null : null;
};
