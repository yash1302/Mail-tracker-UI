export const BUILT_IN_VARIABLES = [
  { key: "firstName", label: "First name" },
  { key: "lastName", label: "Last name" },
  { key: "fullName", label: "Full name" },
  { key: "company", label: "Company" },
  { key: "email", label: "Recipient email" },
  { key: "senderName", label: "Your name" },
  { key: "senderEmail", label: "Your Gmail address" },
];

export const AUTO_FILLED_KEYS = ["email", "senderName", "senderEmail"];

export const LARGE_SEND_THRESHOLD = 100;
export const MAX_RECIPIENTS = 500;

export const matchKey = (key) => key.toLowerCase().replace(/[^a-z0-9]/g, "");

export const toCamelKey = (label) => {
  const words = label.trim().split(/[^a-zA-Z0-9]+/).filter(Boolean);
  return words
    .map((w, i) =>
      i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase(),
    )
    .join("");
};

export const hasPlaceholders = (...texts) =>
  texts.some((t) => /(^|[^\\])\{\{/.test(t || ""));

export const placeholderFor = (key) => `{{${key}}}`;

export const extractTemplateKeys = (...texts) => {
  const keys = new Map();
  texts.forEach((text) => {
    const plain = (text || "").replace(/<[^>]*>/g, "");
    for (const m of plain.matchAll(/(^|[^\\])\{\{\s*([^}|]+?)\s*(\|[^}]*)?\}\}/g)) {
      const key = toCamelKey(m[2]);
      if (key && !keys.has(matchKey(key))) keys.set(matchKey(key), key);
    }
  });
  return [...keys.values()];
};

export const contactToValues = (contact) => {
  const values = { ...(contact.variables || {}) };
  ["firstName", "lastName", "company"].forEach((k) => {
    if (contact[k]) values[k] = contact[k];
  });
  return values;
};

export const cleanValues = (values = {}) =>
  Object.fromEntries(
    Object.entries(values).filter(([, v]) => v !== undefined && `${v}`.trim() !== ""),
  );

export const describeMissing = (missingList = []) => {
  const counts = {};
  missingList.forEach(({ missing }) =>
    missing.forEach((k) => (counts[k] = (counts[k] || 0) + 1)),
  );
  return Object.entries(counts).map(
    ([key, count]) =>
      `${count} recipient${count > 1 ? "s are" : " is"} missing {{${key}}}`,
  );
};

export const summarizeSendResult = (data) => {
  const results = data?.results || [];
  const sent = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;
  const skipped = data?.skipped?.length || 0;
  return `Sent to ${sent}, failed ${failed}, skipped ${skipped}`;
};
