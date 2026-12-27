import { useEffect, useRef, useState } from "react";
import {
  getContactsApi,
  validatePersonalizationApi,
} from "../utils/api.utils.js";
import {
  AUTO_FILLED_KEYS,
  cleanValues,
  contactToValues,
  extractTemplateKeys,
  hasPlaceholders,
  matchKey,
} from "../utils/personalization.js";

const DEFAULT_OPTIONS = {
  useContacts: true,
  saveContacts: true,
  guessFromEmail: false,
};

const uniqueKeys = (keys) => {
  const seen = new Map();
  keys.forEach((k) => !seen.has(matchKey(k)) && seen.set(matchKey(k), k));
  return [...seen.values()];
};

// `extraBodies` are the automatic follow-ups: their {{placeholders}} need values too.
const NO_BODIES = [];

const usePersonalization = ({
  targets,
  subject,
  body,
  extraBodies = NO_BODIES,
  gmailAccountId,
  demoMode,
}) => {
  const [enabled, setEnabled] = useState(false);
  const [values, setValues] = useState({});
  const [customColumns, setCustomColumns] = useState([]);
  const [sheetColumns, setSheetColumns] = useState([]);
  const [contactValues, setContactValues] = useState({});
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [validation, setValidation] = useState(null);
  const [validating, setValidating] = useState(false);
  const lookedUp = useRef(new Set());
  const validationRun = useRef(0);

  const usesPlaceholders = hasPlaceholders(subject, body, ...extraBodies);
  const active = enabled || usesPlaceholders;

  const templateKeys = uniqueKeys([
    ...(validation?.variablesUsed || []).map((v) => v.key),
    ...extractTemplateKeys(subject, body, ...extraBodies),
  ]);

  const columns = uniqueKeys([...templateKeys, ...sheetColumns, ...customColumns]).filter(
    (k) => !AUTO_FILLED_KEYS.map(matchKey).includes(matchKey(k)),
  );

  const effectiveValues = (email) => ({
    ...(options.useContacts ? contactValues[email] : {}),
    ...cleanValues(values[email]),
  });

  const buildRecipients = () =>
    targets.map((email) => ({ email, variables: effectiveValues(email) }));

  const buildPayload = () => ({
    gmailAccountId,
    subject,
    body,
    to: targets,
    recipients: buildRecipients(),
    useContacts: options.useContacts,
    guessFromEmail: options.guessFromEmail,
  });

  const missingByEmail = Object.fromEntries(
    (validation?.missing || []).map((m) => [m.email, m.missing.map(matchKey)]),
  );

  const targetsKey = targets.join(",");

  useEffect(() => {
    if (!active || demoMode) return;
    const pending = targets.filter((e) => !lookedUp.current.has(e));
    if (!pending.length) return;

    const timer = setTimeout(async () => {
      pending.forEach((e) => lookedUp.current.add(e));
      try {
        for (let i = 0; i < pending.length; i += 100) {
          const chunk = pending.slice(i, i + 100);
          const result = await getContactsApi({ emails: chunk.join(","), limit: 200 });
          const found = Object.fromEntries(
            (result.data?.items || []).map((c) => [c.email, contactToValues(c)]),
          );
          setContactValues((prev) => ({ ...prev, ...found }));
        }
      } catch {
        pending.forEach((e) => lookedUp.current.delete(e));
      }
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, demoMode, targetsKey]);

  const runValidation = async () => {
    const runId = ++validationRun.current;
    setValidating(true);
    try {
      const result = await validatePersonalizationApi({
        ...buildPayload(),
        body: [body, ...extraBodies].join("\n"),
      });
      if (runId === validationRun.current) setValidation(result.data);
      return result.data;
    } finally {
      if (runId === validationRun.current) setValidating(false);
    }
  };

  const validationKey = JSON.stringify([
    subject,
    body,
    extraBodies,
    targets,
    values,
    contactValues,
    options,
  ]);

  useEffect(() => {
    if (!active || demoMode || !usesPlaceholders || !targets.length) {
      validationRun.current++;
      setValidation(null);
      setValidating(false);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        await runValidation();
      } catch {
        setValidation(null);
      }
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, demoMode, usesPlaceholders, validationKey]);

  const setCell = (email, key, value) =>
    setValues((prev) => ({ ...prev, [email]: { ...prev[email], [key]: value } }));

  const addColumn = (key) => setCustomColumns((prev) => uniqueKeys([...prev, key]));

  const removeColumn = (key) => {
    setCustomColumns((prev) => prev.filter((k) => k !== key));
    setSheetColumns((prev) => prev.filter((k) => k !== key));
  };

  const importRows = (rows, sheetKeys, overwrite) => {
    setSheetColumns((prev) => uniqueKeys([...prev, ...sheetKeys]));
    setValues((prev) => {
      const next = { ...prev };
      rows.forEach(({ email, variables }) => {
        next[email] = overwrite
          ? { ...next[email], ...cleanValues(variables) }
          : { ...cleanValues(variables), ...cleanValues(next[email]) };
      });
      return next;
    });
  };

  const appendToFormData = (formData, onMissing = "reject") => {
    if (!active) return;
    formData.append("recipients", JSON.stringify(buildRecipients()));
    formData.append("onMissing", onMissing);
    formData.append("useContacts", String(options.useContacts));
    formData.append("saveContacts", String(options.saveContacts));
    formData.append("guessFromEmail", String(options.guessFromEmail));
  };

  const reset = () => {
    setEnabled(false);
    setValues({});
    setCustomColumns([]);
    setSheetColumns([]);
    setValidation(null);
    setContactValues({});
    lookedUp.current = new Set();
  };

  const hasUnsavedData =
    sheetColumns.length > 0 ||
    Object.values(values).some((v) => Object.keys(cleanValues(v)).length > 0);

  return {
    active,
    enabled,
    setEnabled,
    usesPlaceholders,
    columns,
    templateKeys,
    values,
    contactValues,
    options,
    setOptions,
    validation,
    validating,
    missingByEmail,
    hasUnsavedData,
    setCell,
    addColumn,
    removeColumn,
    importRows,
    buildPayload,
    runValidation,
    appendToFormData,
    reset,
  };
};

export default usePersonalization;
