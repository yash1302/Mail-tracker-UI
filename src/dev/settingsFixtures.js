import { useSearchParams } from "react-router-dom";

// Dev-only Gmail account states for Settings, which demo mode never shows.
// Open /settings?acct=<state>. They replace `accounts` from userContext, the
// same boundary the real data comes through. Never shipped.
//   setup      connected 3 days ago, add-on not used yet (Install add-on)
//   reconnect  Google asks to reconnect (needsReconnect)
//   long       a 68-character address
//   worst      3 accounts: the 68-char address needing Reconnect and the
//              add-on, a 2-letter local part with no dates, an Arabic
//              address with a broken connect date and an add-on date ahead
//              of the clock
//   none       no account connected
//   loading    the accounts haven't loaded yet
//   error      loading the accounts failed
const day = 86400000;
const ago = (n) => new Date(Date.now() - n * day).toISOString();

const STATES = {
  setup: () => [{ gmailAccountId: "dev1", email: "alex.morgan@gmail.com", connectedAt: ago(3), addonLastSeenAt: null }],
  reconnect: () => [
    {
      gmailAccountId: "dev1",
      email: "alex.morgan@gmail.com",
      connectedAt: ago(120),
      addonLastSeenAt: ago(2),
      needsReconnect: true,
    },
  ],
  long: () => [
    {
      gmailAccountId: "dev1",
      email: "bartholomew.fitzgerald.recruiting@northwind-industries-holdings.com",
      connectedAt: ago(40),
      addonLastSeenAt: ago(0.2),
    },
  ],
  worst: () => [
    {
      gmailAccountId: "dev1",
      email: "bartholomew.fitzgerald.recruiting@northwind-industries-holdings.com",
      connectedAt: ago(400),
      addonLastSeenAt: null,
      needsReconnect: true,
    },
    { gmailAccountId: "dev2", email: "hr@x.io" },
    {
      gmailAccountId: "dev3",
      email: "نور.الهدى@شركة-التوظيف.example",
      connectedAt: "not a date",
      addonLastSeenAt: ago(-2),
    },
  ],
  none: () => [],
  loading: () => [],
  error: () => [],
};

// For the dev toggle (src/dev/ScheduledDataToggle.jsx): [key, label].
export const ACCOUNT_STATES = [
  ["setup", "Setup"],
  ["reconnect", "Reconnect"],
  ["long", "Long"],
  ["worst", "Worst"],
  ["none", "None"],
  ["loading", "Loading"],
  ["error", "Error"],
];

// The chosen state's { accounts, status }, or null for the real ones.
export const useDevAccounts = () => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return null;
  const state = params.get("acct");
  const accounts = STATES[state]?.();
  if (!accounts) return null;
  return { accounts, status: state === "loading" || state === "error" ? state : "ready" };
};
