import isEmail from "validator/lib/isEmail";

export const MAX_SUGGESTIONS = 5;

// Everyone the user has written to, from the sent threads:
// [{ email, lastSentAt }]. Replies they received are not counted.
export const sentRecipients = (threads) => {
  const found = new Map();
  (threads || []).forEach((thread) =>
    (thread.messages || []).forEach((message) => {
      if (message.direction !== "outgoing") return;
      const time = new Date(message.sentAt).getTime() || 0;
      [message.to, message.cc, message.bcc].flat().forEach((raw) => {
        const email = (raw?.match(/<([^>]+)>/)?.[1] || raw || "").trim();
        if (!isEmail(email)) return;
        const key = email.toLowerCase();
        const seen = found.get(key);
        if (!seen || time > seen.lastSentAt) found.set(key, { email, lastSentAt: time });
      });
    }),
  );
  return [...found.values()];
};

// 0: the address starts with the query, 1: a part of it does ("jadhav" in
// "yash.jadhav@…"), 2: the query is anywhere in it, 3: only the contact's name
// or company matches. -1: no match.
const rank = ({ email, name, company }, q) => {
  const address = email.toLowerCase();
  if (address.startsWith(q)) return 0;
  if (address.split(/[^\p{L}\p{N}]+/u).some((part) => part.startsWith(q))) return 1;
  if (address.includes(q)) return 2;
  return `${name} ${company}`.toLowerCase().includes(q) ? 3 : -1;
};

// Best matches first; among equal matches, the most recently emailed first.
export const matchSuggestions = ({ query, sent, contacts, exclude }) => {
  const q = query.toLowerCase();
  if (!q) return [];

  const people = new Map();
  sent.forEach((s) => {
    const key = s.email.toLowerCase();
    if (s.lastSentAt >= (people.get(key)?.lastSentAt ?? -1)) {
      people.set(key, { ...s, name: "", company: "" });
    }
  });
  contacts.forEach((c) => {
    const key = c.email.toLowerCase();
    people.set(key, {
      email: people.get(key)?.email || c.email,
      lastSentAt: people.get(key)?.lastSentAt ?? -1,
      name: [c.firstName?.trim(), c.lastName?.trim()].filter(Boolean).join(" "),
      company: c.company?.trim() || "",
    });
  });
  exclude.forEach((email) => people.delete(email.toLowerCase()));

  return [...people.values()]
    .map((person) => ({ ...person, rank: rank(person, q) }))
    .filter((person) => person.rank >= 0 && person.email.toLowerCase() !== q)
    .sort((a, b) => a.rank - b.rank || b.lastSentAt - a.lastSentAt || a.email.localeCompare(b.email))
    .slice(0, MAX_SUGGESTIONS);
};
