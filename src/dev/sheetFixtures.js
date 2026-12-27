// Dev-only stand-in for the "parse sheet" API, so the sheet upload, its row
// issues and the email-column chooser can be reviewed in demo mode (no backend).
// Active only in development with a ?data=<state> fixture; the real API call is
// unchanged. Test file: src/dev/sheet-worst.csv (fetch it from the dev server).
import isEmail from "validator/lib/isEmail";
import { extractTemplateKeys, matchKey, toCamelKey } from "../utils/personalization.js";

// Small CSV reader: quoted fields, "" escapes, commas and newlines in quotes.
const readCsv = (text) => {
  const rows = [[]];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (field += '"'), i++;
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") rows.at(-1).push(field), (field = "");
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      rows.at(-1).push(field), (field = ""), rows.push([]);
    } else field += c;
  }
  rows.at(-1).push(field);
  return rows.filter((r) => r.some((v) => v.trim()));
};

const fail = (message, details) => Object.assign(new Error(message), { status: 400, details });

// Same shape as the API's data: { recipients: [{ email, variables }], columns: [{ key, header }], rowErrors }.
export const devParseSheet = async ({ file, emailColumn, subject, body }) => {
  await new Promise((r) => setTimeout(r, 350));
  const [headers = [], ...rows] = readCsv((await file.text()).replace(/^\uFEFF/, ""));
  const columns = headers.map((header) => ({ header, key: toCamelKey(header) }));
  const emailIndex = emailColumn
    ? headers.indexOf(emailColumn)
    : columns.findIndex((c) => matchKey(c.key) === "email" || matchKey(c.key) === "emailaddress");
  if (emailIndex < 0) {
    throw fail("Couldn't find an email column. Choose the column that has the addresses.", {
      columns,
    });
  }

  const needed = extractTemplateKeys(subject, body);
  const seen = new Set();
  const recipients = [];
  const rowErrors = [];
  rows.forEach((cells, i) => {
    const row = i + 2; // header is row 1
    const email = (cells[emailIndex] || "").trim().toLowerCase();
    if (!email) return rowErrors.push({ row, error: "No email address" });
    if (!isEmail(email)) return rowErrors.push({ row, email, error: "Invalid email address" });
    if (seen.has(email)) return rowErrors.push({ row, email, error: "Duplicate of an earlier row" });
    seen.add(email);
    const variables = {};
    columns.forEach((c, j) => {
      if (j !== emailIndex && cells[j]?.trim()) variables[c.key] = cells[j].trim();
    });
    const have = new Set(["email", ...Object.keys(variables)].map(matchKey));
    const missing = needed.filter((k) => !have.has(matchKey(k)));
    if (missing.length) rowErrors.push({ row, email, error: "Missing values", missing });
    recipients.push({ email, variables });
  });

  return {
    data: {
      recipients,
      columns: columns.filter((_, j) => j !== emailIndex).concat({ header: headers[emailIndex], key: "email" }),
      rowErrors,
    },
  };
};

// Recipients the send check would report as missing values, for opening
// MissingValuesDialog with ?dialog=missing without sending anything.
export const devMissingPrompt = (targets, keys) => ({
  dev: true,
  action: "send",
  total: targets.length,
  missing: targets.map((email, i) => ({
    email,
    missing: keys.length ? keys.slice(0, (i % keys.length) + 1) : ["firstName"],
  })),
});
