// Dev-only stand-in for the "Preview as recipient" API, so the preview can be
// opened and reviewed in demo mode (which blocks the real call). Active only in
// development with a ?data=<state> fixture; the real API call is unchanged.
import { matchKey, toCamelKey } from "../utils/personalization.js";

const PLACEHOLDER = /(^|[^\\])\{\{\s*([^}|]+?)\s*(?:\|\s*"([^"]*)"\s*)?\}\}/g;

const escapeHtml = (text) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const render = (text, variables, missing, html) =>
  (text || "").replace(PLACEHOLDER, (_, before, rawKey, fallback) => {
    const key = matchKey(toCamelKey(rawKey));
    const value = Object.entries(variables).find(([k, v]) => matchKey(k) === key && `${v}`.trim())?.[1];
    if (value == null && fallback == null) missing.add(toCamelKey(rawKey));
    const out = value ?? fallback ?? "";
    return before + (html ? escapeHtml(`${out}`) : out);
  });

// Same shape as the API's data: { total, items: [{ email, subject, html, missing }] }.
export const devPreviewPage = async ({ subject, body, recipients }, offset, limit) => {
  await new Promise((r) => setTimeout(r, 350));
  const items = recipients.slice(offset, offset + limit).map(({ email, variables }) => {
    const vars = { email, ...variables };
    const missing = new Set();
    return {
      email,
      subject: render(subject, vars, missing, false),
      html: render(body, vars, missing, true),
      missing: [...missing],
    };
  });
  return { data: { total: recipients.length, items } };
};
