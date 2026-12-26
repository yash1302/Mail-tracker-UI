import { FiSend, FiClock, FiGrid, FiFileText, FiUsers } from "react-icons/fi";

// The five sections: the sidebar on md and up, the tab bar (TabBar.jsx) below md.
// `short` is the phone tab bar label (TabBar.jsx): one word that fits 64px at 320px.
export const MENU = [
  { label: "Dashboard", short: "Dashboard", to: "/dashboard", Icon: FiGrid },
  { label: "Send emails", short: "Send", to: "/send_mail", Icon: FiSend },
  { label: "Drafts", short: "Drafts", to: "/drafts", Icon: FiFileText },
  { label: "Follow-ups", short: "Follow-ups", to: "/followups", Icon: FiClock },
  { label: "Contacts", short: "Contacts", to: "/contacts", Icon: FiUsers },
];
