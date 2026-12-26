// Prototype only (dev): shared data for the three phone app-shell layouts.
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { FiSend, FiClock, FiGrid, FiFileText, FiSettings, FiUsers } from "react-icons/fi";

export const BASE = "/prototypes/app-shell";

// [path under BASE, full label, short tab label, subtitle, icon]
export const PAGES = [
  ["dashboard", "Dashboard", "Home", "Clicks, recorded replies and who needs a nudge.", FiGrid],
  ["send_mail", "Send emails", "Send", "Write, schedule and review your outreach.", FiSend],
  ["drafts", "Drafts", "Drafts", "Reusable templates for your applications.", FiFileText],
  ["followups", "Follow-ups", "Follow-ups", "Applications with no reply after 7 days.", FiClock],
  ["contacts", "Contacts", "Contacts", "Recruiters and people you reach out to.", FiUsers],
];
export const SETTINGS = ["settings", "Settings", "Settings", "Connected Gmail accounts and permissions.", FiSettings];

// Keeps ?v= on every in-prototype link so the chosen layout survives navigation.
export const useProtoLink = () => {
  const { search } = useLocation();
  return (page) => ({ pathname: page ? `${BASE}/${page}` : BASE, search });
};

export const useCurrentPage = () => {
  const { pathname } = useLocation();
  const slug = pathname.slice(BASE.length + 1).split("/")[0];
  return [...PAGES, SETTINGS].find(([p]) => p === slug) || null;
};

// True while a text field has focus: on a phone that means the keyboard is up,
// and bottom chrome would ride on top of it (interactive-widget=resizes-content).
const isTextField = (el) =>
  el?.isContentEditable ||
  el?.tagName === "TEXTAREA" ||
  (el?.tagName === "INPUT" && !/^(checkbox|radio|button|submit|file|range|color)$/.test(el.type));

export const useTyping = () => {
  const [typing, setTyping] = useState(() => isTextField(document.activeElement));
  useEffect(() => {
    const update = () => setTyping(isTextField(document.activeElement));
    const onOut = () => setTimeout(update, 0);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", onOut);
    };
  }, []);
  return typing;
};
