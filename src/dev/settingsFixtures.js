import { useSearchParams } from "react-router-dom";

// Dev-only Gmail account states for Settings, which demo mode never shows.
// Open /settings?acct=<state>. They replace `accounts` from userContext, the
// same boundary the real data comes through. Never shipped.
//   setup      connected 3 days ago, add-on not used yet (Install add-on)
//   reconnect  Google asks to reconnect (needsReconnect)
//   long       a 68-character address
//   none       no account connected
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
  none: () => [],
};

// The chosen state's accounts, or null for the real ones.
export const useDevAccounts = () => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return null;
  return STATES[params.get("acct")]?.() ?? null;
};
