// Copy and helpers shared by the desktop Settings panels and the phone layout.
import { FiCheckCircle, FiMail, FiShield } from "react-icons/fi";
import { formatRelativeTime } from "../../utils/relativeTime.js";
import { toDate } from "../../utils/recipient.js";

export const DISCONNECT_EFFECTS = [
  "Emails can no longer be sent from this account.",
  "Replies to emails sent from it will no longer be recorded.",
  "Active campaigns using this account may be interrupted.",
];

export const SCOPES = [
  {
    Icon: FiMail,
    title: "Send emails",
    desc: "Sends the emails you write from your Gmail address.",
  },
  {
    Icon: FiCheckCircle,
    title: "Record replies you open",
    desc: "When you open a reply in Gmail with the Mail Tracker add-on open, it's recorded here.",
  },
  {
    Icon: FiShield,
    title: "Never sees your password",
    desc: "You sign in with Google directly. We only receive an access token.",
  },
];

export const PERMISSIONS_URL = "https://myaccount.google.com/permissions";

export const fmtDate = (d) =>
  toDate(d)?.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });

export const addonNote = (acc) => {
  if (acc.addonLastSeenAt === null) return "Add-on not used yet";
  if (acc.addonLastSeenAt) return `Add-on used ${formatRelativeTime(acc.addonLastSeenAt)}`;
  return null;
};

// "Connected <date>" and the add-on note, as separate items (phones wrap between them).
export const statusParts = (acc) => {
  const connected = fmtDate(acc.connectedAt);
  return [connected && `Connected ${connected}`, addonNote(acc)].filter(Boolean);
};
