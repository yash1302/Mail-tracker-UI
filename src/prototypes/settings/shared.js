// Prototype data and actions for the phone Settings layouts (dev only).
// Accounts come from the app (demo account), or from `&acct=` to see the
// states demo mode never shows. Every action that would reach Google or the
// backend shows the real screen's demo toast instead.
import { createElement, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiCheckCircle, FiMail, FiShield } from "react-icons/fi";
import { userContext } from "../../context/userContext.js";
import { ADDON_INSTALL_URL } from "../../utils/api.config.js";
import { formatRelativeTime } from "../../utils/relativeTime.js";
import { toDate } from "../../utils/recipient.js";
import useBackClose from "../../hooks/useBackClose.js";
import useLogout from "../../hooks/useLogout.js";

const day = 86400000;
const ago = (n) => new Date(Date.now() - n * day).toISOString();

// ?acct=demo (default) | setup | reconnect | long | none
const STATES = {
  setup: [{ gmailAccountId: "p1", email: "alex.morgan@gmail.com", connectedAt: ago(3), addonLastSeenAt: null }],
  reconnect: [
    { gmailAccountId: "p1", email: "alex.morgan@gmail.com", connectedAt: ago(120), addonLastSeenAt: ago(2), needsReconnect: true },
  ],
  long: [
    {
      gmailAccountId: "p1",
      email: "bartholomew.fitzgerald.recruiting@northwind-industries-holdings.com",
      connectedAt: ago(40),
      addonLastSeenAt: ago(0.2),
    },
  ],
  none: [],
};

export const useProtoAccounts = () => {
  const { accounts } = useContext(userContext);
  const [params] = useSearchParams();
  return STATES[params.get("acct")] ?? accounts;
};

export const SCOPES = [
  { Icon: FiMail, title: "Send emails", desc: "Sends the emails you write from your Gmail address." },
  {
    Icon: FiCheckCircle,
    title: "Record replies you open",
    desc: "When you open a reply in Gmail with the Mail Tracker add-on open, it's recorded here.",
  },
  { Icon: FiShield, title: "Never sees your password", desc: "You sign in with Google directly. We only receive an access token." },
];

export const DISCONNECT_EFFECTS = [
  "Emails can no longer be sent from this account.",
  "Replies to emails sent from it will no longer be recorded.",
  "Active campaigns using this account may be interrupted.",
];

export const PERMISSIONS_URL = "https://myaccount.google.com/permissions";

export const fmtDate = (d) =>
  toDate(d)?.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });

export const addonNote = (acc) => {
  if (acc.addonLastSeenAt === null) return "Add-on not used yet";
  if (acc.addonLastSeenAt) return `Add-on used ${formatRelativeTime(acc.addonLastSeenAt)}`;
  return null;
};

export const statusLine = (acc) =>
  [fmtDate(acc.connectedAt) && `Connected ${fmtDate(acc.connectedAt)}`, addonNote(acc)].filter(Boolean).join(" · ");

// The real screen's handlers, demo-safe.
export const useSettingsActions = () => {
  const { userName, demoMode } = useContext(userContext);
  const logout = useLogout();
  return {
    userName,
    demoMode,
    connect: () => toast.info("Demo mode — Gmail connection is simulated."),
    disconnect: () => toast.info("Demo mode — Gmail disconnection is simulated."),
    installAddon: () =>
      ADDON_INSTALL_URL
        ? window.open(ADDON_INSTALL_URL, "_blank", "noreferrer")
        : toast.info("Prototype — the add-on link isn't set in this environment."),
    logout,
    logoutLabel: demoMode ? "Exit demo" : "Log out",
  };
};

export const GoogleIcon = ({ size = 16 }) =>
  createElement(
    "svg",
    { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": "true" },
    createElement("path", {
      d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z",
      fill: "#4285F4",
    }),
    createElement("path", {
      d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z",
      fill: "#34A853",
    }),
    createElement("path", {
      d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z",
      fill: "#FBBC05",
    }),
    createElement("path", {
      d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z",
      fill: "#EA4335",
    }),
  );

// One Back stack for the whole prototype (same as the contacts prototype):
// the harness owns the single useBackClose; each sub-page, sheet or confirm
// registers a layer, and Back closes the newest one.
const layers = [];
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

export const useLayer = (active, onBack) => {
  const ref = useRef(onBack);
  useLayoutEffect(() => {
    ref.current = onBack;
  });
  useEffect(() => {
    if (!active) return;
    const layer = () => ref.current();
    layers.push(layer);
    notify();
    return () => {
      layers.splice(layers.indexOf(layer), 1);
      notify();
    };
  }, [active]);
};

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useBackLayers = () => {
  const depth = useSyncExternalStore(subscribe, () => layers.length);
  useBackClose(depth, () => layers.at(-1)?.());
};

// A confirm with its own Back layer.
export const useConfirm = () => {
  const [open, setOpen] = useState(null);
  useLayer(Boolean(open), () => setOpen(null));
  return [open, setOpen];
};
