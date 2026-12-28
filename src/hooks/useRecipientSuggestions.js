import { useContext, useEffect, useState } from "react";
import isEmail from "validator/lib/isEmail";
import { userContext } from "../context/userContext.js";
import { getContactsApi, getSentEmails } from "../utils/api.utils.js";
import { matchSuggestions, sentRecipients } from "../utils/recipientSuggestions.js";
import { DEMO_EMAILS } from "../data/demoData.js";

const CONTACT_DELAY = 250;
const CONTACT_LIMIT = 10;

// gmailAccountId -> Promise<sent recipients>. The sent list is large, so it is
// loaded once per page load and shared by To, CC and BCC.
const sentCache = new Map();

const loadSent = (account) => {
  const key = account.gmailAccountId;
  if (!sentCache.has(key)) {
    sentCache.set(
      key,
      getSentEmails(key, account.id)
        .then((result) => sentRecipients(result?.data))
        .catch(() => {
          sentCache.delete(key); // retry the next time the field is used
          return [];
        }),
    );
  }
  return sentCache.get(key);
};

// After a send, the next suggestions load the list again with the new addresses.
export const refreshSentRecipients = () => sentCache.clear();

// Addresses this user has emailed or saved in Contacts that match what is typed.
// Loads nothing until `active` (the field has focus). A failed load only means
// no suggestions; typing an address in full always works.
const useRecipientSuggestions = (query, { active, exclude }) => {
  const { accounts, demoMode } = useContext(userContext);
  const [sent, setSent] = useState([]);
  const [contacts, setContacts] = useState([]);
  const search = query.trim();

  useEffect(() => {
    if (!active) return;
    let live = true;
    const load = demoMode
      ? Promise.resolve([sentRecipients(DEMO_EMAILS)])
      : Promise.all((accounts || []).map(loadSent));
    load.then((lists) => live && setSent(lists.flat()));
    return () => {
      live = false;
    };
  }, [active, accounts, demoMode]);

  useEffect(() => {
    if (!active || demoMode || search.length < 2) return;
    let live = true;
    const timer = setTimeout(() => {
      getContactsApi({ search, page: 1, limit: CONTACT_LIMIT })
        .then((result) => {
          if (!live) return;
          setContacts((result?.data?.items || []).filter((c) => isEmail(c.email || "")));
        })
        .catch(() => {});
    }, CONTACT_DELAY);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [active, demoMode, search]);

  return active ? matchSuggestions({ query: search, sent, contacts, exclude }) : [];
};

export default useRecipientSuggestions;
