// Turns a follow-up row into what the user recognises: the company they
// applied to (from the email domain) and how long ago they wrote.

// Mailbox providers: the domain says nothing about the employer.
const PERSONAL_PROVIDERS = new Set([
  "gmail",
  "googlemail",
  "outlook",
  "hotmail",
  "live",
  "msn",
  "yahoo",
  "ymail",
  "icloud",
  "me",
  "mac",
  "aol",
  "proton",
  "protonmail",
  "zoho",
  "gmx",
  "yandex",
  "rediffmail",
]);

// Applicant-tracking systems: the domain is the hiring tool, not the employer.
const HIRING_TOOLS = {
  lever: "Lever",
  greenhouse: "Greenhouse",
  "greenhouse-mail": "Greenhouse",
  workday: "Workday",
  myworkdayjobs: "Workday",
  ashbyhq: "Ashby",
  smartrecruiters: "SmartRecruiters",
  icims: "iCIMS",
  jobvite: "Jobvite",
  bamboohr: "BambooHR",
  workable: "Workable",
  recruitee: "Recruitee",
  teamtailor: "Teamtailor",
  breezyhr: "Breezy HR",
  applytojob: "JazzHR",
  jazzhr: "JazzHR",
  personio: "Personio",
};

// Second-level labels that sit under a country code (example.co.uk).
const SECOND_LEVEL = new Set(["co", "com", "org", "net", "ac", "gov", "edu"]);

const titleCase = (text) =>
  text.replace(/\b\p{L}/gu, (c) => c.toUpperCase());

export const recipientEmail = (row) => row?.to?.[0] || row?.email || "";

export const nameFromEmail = (email) =>
  titleCase(email.split("@")[0].replace(/[._]+/g, " ").trim());

// The registrable label of the domain: "globex" for ops@careers.globex.com,
// "initech" for hr@initech.co.uk.
const domainLabel = (email) => {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) return null;

  const labels = domain.split(".").filter(Boolean);
  if (labels.length < 2) return null;

  let index = labels.length - 2;
  if (index > 0 && SECOND_LEVEL.has(labels[index]) && labels.at(-1).length === 2) {
    index -= 1;
  }
  return labels[index];
};

export const hiringToolFromEmail = (email) => HIRING_TOOLS[domainLabel(email)] || null;

export const companyFromEmail = (email) => {
  const label = domainLabel(email);
  if (!label || PERSONAL_PROVIDERS.has(label) || HIRING_TOOLS[label]) return null;
  return titleCase(label.replace(/-+/g, " "));
};

// What identifies an application, most specific first:
// 1. the company saved in Contacts, 2. the company in the email domain,
// 3. for a hiring-tool address, the subject (the employer usually is in it),
// 4. the person, when they wrote from a personal mailbox.
// `subtitle` is the subject unless it already became the title.
export const recipientIdentity = (row, savedCompany) => {
  const email = recipientEmail(row);
  const via = hiringToolFromEmail(email);
  const subject = row?.subject?.trim() || "";
  const company = savedCompany || companyFromEmail(email);

  if (company) return { title: company, subtitle: subject, via };
  // The mailbox name ("no-reply", "talent") says nothing either; the meta line
  // still shows the address and the tool.
  if (via) return { title: subject || "(no subject)", subtitle: "", via };
  return {
    title: row?.name || nameFromEmail(email) || email,
    subtitle: subject,
    via,
  };
};

export const recipientLabel = (row, savedCompany) =>
  recipientIdentity(row, savedCompany).title;

const DAY = 86400000;

// Anything before this, or in the future, is a broken timestamp, not a date.
const EARLIEST_SENT = Date.UTC(2000, 0, 1);

export const daysSince = (row) => {
  if (Number.isFinite(row?.daysSince)) return row.daysSince;
  const sent = new Date(row?.sentAt).getTime();
  if (Number.isNaN(sent) || sent < EARLIEST_SENT || sent > Date.now() + DAY) return null;
  return Math.floor(Math.max(0, Date.now() - sent) / DAY);
};

const COUNT = new Intl.NumberFormat();

export const formatCount = (value) => COUNT.format(value);

// A Date, or null for a missing, unparsable or placeholder (1970) timestamp.
export const toDate = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const date = new Date(value);
  const time = date.getTime();
  return Number.isNaN(time) || time < EARLIEST_SENT ? null : date;
};

export const fullDate = (value) => {
  const date = toDate(value);
  return date ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date) : "";
};

export const shortDate = (value) => toDate(value)?.toLocaleDateString() ?? "";
