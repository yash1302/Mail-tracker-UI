// Shared by all three layouts: the phone version of ContactModal. A full-screen
// form (long task) with Cancel on the left and Save on the right of a sticky
// header, as the iOS and Android contact editors do. Back and Cancel ask
// before throwing away typed text; nothing typed closes at once.
import { useEffect, useState } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import isEmail from "validator/lib/isEmail";
import { toast } from "react-toastify";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import { Input, Label } from "../../components/common/Field.jsx";
import { toCamelKey } from "../../utils/personalization.js";
import { LIMITS } from "../../utils/limits.js";
import { useLayer } from "./shared.js";

const BASIC = [
  ["firstName", "First name", LIMITS.name],
  ["lastName", "Last name", LIMITS.name],
];

const ContactForm = ({ contact, onClose, onSave, onDelete }) => {
  const isEdit = !!contact;
  const initial = {
    email: contact?.email || "",
    firstName: contact?.firstName || "",
    lastName: contact?.lastName || "",
    company: contact?.company || "",
  };
  const initialVars = Object.entries(contact?.variables || {}).map(([key, value]) => ({ key, value }));
  const [form, setForm] = useState(initial);
  const [variables, setVariables] = useState(initialVars);
  const [ask, setAsk] = useState(null); // "leave" | "delete"

  const dirty =
    JSON.stringify(form) !== JSON.stringify(initial) ||
    JSON.stringify(variables) !== JSON.stringify(initialVars);

  const leave = () => (dirty ? setAsk("leave") : onClose());
  useLayer(true, leave);
  useLayer(!!ask, () => setAsk(null));

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !ask && leave();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const updateVariable = (index, field, value) =>
    setVariables((rows) => rows.map((r, i) => (i === index ? { ...r, [field]: value } : r)));

  const save = () => {
    const email = form.email.trim();
    if (!isEmail(email)) {
      toast.warning("Enter a valid email address.");
      return;
    }
    const keys = variables.map((v) => toCamelKey(v.key)).filter(Boolean);
    if (new Set(keys).size !== keys.length) {
      toast.warning("Each custom variable needs a different name.");
      return;
    }
    onSave({
      ...(contact?.id ? { id: contact.id } : {}),
      email,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      company: form.company.trim(),
      variables: Object.fromEntries(
        variables.filter((v) => toCamelKey(v.key)).map((v) => [toCamelKey(v.key), v.value.trim()]),
      ),
    });
    onClose();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={isEdit ? "Edit contact" : "New contact"} className="fixed inset-0 z-50 flex animate-rise flex-col bg-surface">
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line px-2 pt-[env(safe-area-inset-top)]">
        <button type="button" onClick={leave} className="h-11 rounded-md px-3 text-[15px] text-ink-2 active:bg-paper-2">
          Cancel
        </button>
        <h2 className="truncate text-[15px] font-semibold text-ink">{isEdit ? "Edit contact" : "New contact"}</h2>
        <button type="button" onClick={save}
          className="relative mr-1 h-9 rounded-md bg-ink px-4 text-[15px] font-medium text-white before:absolute before:-inset-1 before:content-[''] active:bg-ink-2">
          {isEdit ? "Save" : "Create"}
        </button>
      </header>

      <div className="flex flex-1 scroll-pt-4 flex-col gap-5 overflow-y-auto overscroll-contain px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5">
        <div>
          <Label htmlFor="proto-contact-email">Email</Label>
          <Input
            id="proto-contact-email"
            type="email"
            inputMode="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="name@company.com"
            className="h-11 font-mono"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {BASIC.map(([key, label, maxLength]) => (
            <div key={key} className="min-w-0">
              <Label htmlFor={`proto-contact-${key}`}>{label}</Label>
              <Input
                id={`proto-contact-${key}`}
                value={form[key]}
                maxLength={maxLength}
                autoComplete="off"
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="h-11"
              />
            </div>
          ))}
          <div className="col-span-2">
            <Label htmlFor="proto-contact-company">Company</Label>
            <Input
              id="proto-contact-company"
              value={form.company}
              maxLength={LIMITS.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="h-11"
            />
          </div>
        </div>

        <div>
          <Label>Custom variables</Label>
          <p className="-mt-0.5 mb-2.5 text-[12.5px] text-ink-3">Fill {"{{placeholders}}"} in your emails.</p>
          <div className="flex flex-col gap-2">
            {variables.map((v, i) => (
              // Name above value: side by side left ~80px per field at 320px.
              <div key={i} className="flex items-start gap-1 rounded-lg border border-line bg-paper p-2">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Input
                    value={v.key}
                    maxLength={LIMITS.variableKey}
                    onChange={(e) => updateVariable(i, "key", e.target.value)}
                    placeholder="Name, e.g. role"
                    aria-label="Variable name"
                    autoCapitalize="none"
                    className="h-11 font-mono"
                  />
                  <Input
                    value={v.value}
                    maxLength={LIMITS.variableValue}
                    onChange={(e) => updateVariable(i, "value", e.target.value)}
                    placeholder="Value"
                    aria-label="Variable value"
                    className="h-11"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setVariables((rows) => rows.filter((_, j) => j !== i))}
                  aria-label="Remove variable"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-3 active:bg-paper-2 active:text-bad"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setVariables((rows) => [...rows, { key: "", value: "" }])}
              className="flex h-11 items-center gap-2 self-start rounded-md px-2 text-[14px] font-medium text-ink-2 active:bg-paper-2"
            >
              <FiPlus size={16} /> Add variable
            </button>
          </div>
        </div>

        {isEdit && onDelete && (
          <button
            type="button"
            onClick={() => setAsk("delete")}
            className="mt-2 flex h-11 items-center justify-center rounded-lg border border-line text-[15px] font-medium text-bad active:bg-bad-tint"
          >
            Delete contact
          </button>
        )}
      </div>

      {ask === "leave" && (
        <ConfirmDialog
          title={isEdit ? "Discard changes?" : "Discard this contact?"}
          message={isEdit ? "Your edits to this contact won't be saved." : "What you typed won't be saved."}
          confirmLabel="Discard"
          cancelLabel="Keep editing"
          danger
          onConfirm={onClose}
          onClose={() => setAsk(null)}
        />
      )}
      {ask === "delete" && (
        <ConfirmDialog
          title="Delete contact?"
          message={`${contact.email} and their saved values will be removed. Emails you already sent are not affected.`}
          confirmLabel="Delete"
          danger
          onConfirm={() => {
            onDelete(contact);
            onClose();
          }}
          onClose={() => setAsk(null)}
        />
      )}
    </div>
  );
};

export default ContactForm;
