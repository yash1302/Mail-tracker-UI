import { Fragment, useContext, useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiPlus, FiTrash2, FiUser } from "react-icons/fi";
import isEmail from "validator/lib/isEmail";
import { toast } from "react-toastify";
import Modal, { ModalFooter, ModalHeader } from "../common/Modal.jsx";
import Button from "../common/Button.jsx";
import Avatar from "../common/Avatar.jsx";
import ConfirmDialog from "../common/ConfirmDialog.jsx";
import { Input, Label } from "../common/Field.jsx";
import { userContext } from "../../context/userContext.js";
import useBackClose from "../../hooks/useBackClose.js";
import { createContactApi, updateContactApi } from "../../utils/api.utils.js";
import { toCamelKey } from "../../utils/personalization.js";
import { fullDate, toDate } from "../../utils/recipient.js";
import { LIMITS } from "../../utils/limits.js";

const PHONE = "(max-width: 767.98px)";
const DAY = 86_400_000;

const BASIC_FIELDS = [
  ["firstName", "First name", LIMITS.name],
  ["lastName", "Last name", LIMITS.name],
  ["company", "Company", LIMITS.company],
];

const toForm = (contact) => ({
  email: contact?.email || "",
  firstName: contact?.firstName || "",
  lastName: contact?.lastName || "",
  company: contact?.company || "",
});
// A sheet import or the API can leave a value null or a number; the inputs
// and Save's trim() need text.
const toRows = (contact) =>
  Object.entries(contact?.variables || {}).map(([key, value]) => ({ key, value: value == null ? "" : String(value) }));

// Name cells that hold only spaces (from a sheet) count as no name.
const contactName = (c) => [c?.firstName?.trim(), c?.lastName?.trim()].filter(Boolean).join(" ");

const lastContacted = (value) => {
  const date = toDate(value);
  if (!date) return "Never";
  const days = Math.floor((Date.now() - date.getTime()) / DAY);
  // A date ahead of this device's clock: the date alone, not "today".
  if (days < 0) return fullDate(date);
  const age = days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
  return `${fullDate(date)} · ${age}`;
};

const FadeIn = ({ children }) => (
  <div className="flex min-h-0 flex-1 flex-col transition-opacity duration-150 ease-out starting:opacity-0">
    {children}
  </div>
);

// One line of the phone contact card.
const CardField = ({ label, children }) => (
  <div className="border-b border-line px-4 py-3 last:border-b-0">
    <p className="text-[12px] text-ink-3 [overflow-wrap:anywhere]">{label}</p>
    <div className="mt-0.5 whitespace-pre-line text-[15px] text-ink [overflow-wrap:anywhere]">{children}</div>
  </div>
);

// `openInView` (phones): open the contact's card first, as native Contacts
// apps do; Edit switches to the form and Save or Cancel return to the card.
// Without it (desktop, New contact) the form opens straight away, as before.
const ContactModal = ({ contact, openInView = false, onClose, onSaved, onDelete }) => {
  const { demoMode } = useContext(userContext);
  const [isPhone] = useState(() => window.matchMedia(PHONE).matches);
  const [current, setCurrent] = useState(contact);
  const isEdit = !!current;
  const [mode, setMode] = useState(openInView && contact ? "view" : "edit");
  const [form, setForm] = useState(() => toForm(contact));
  const [variables, setVariables] = useState(() => toRows(contact));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [ask, setAsk] = useState(null); // "leave" | "delete"
  const variablesRef = useRef(null);
  const focusNewVariable = useRef(false);

  // Phones: a new variable row gets the keyboard straight away, as native
  // editors do when you add a field.
  useEffect(() => {
    if (!focusNewVariable.current) return;
    focusNewVariable.current = false;
    variablesRef.current?.querySelector("[data-variable]:last-of-type input")?.focus();
  }, [variables.length]);

  const addVariable = () => {
    focusNewVariable.current = isPhone;
    setVariables((rows) => [...rows, { key: "", value: "" }]);
  };

  const updateVariable = (index, field, value) =>
    setVariables((rows) => rows.map((r, i) => (i === index ? { ...r, [field]: value } : r)));

  const dirty =
    JSON.stringify(form) !== JSON.stringify(toForm(current)) ||
    JSON.stringify(variables) !== JSON.stringify(toRows(current));

  const backToCard = () => {
    setForm(toForm(current));
    setVariables(toRows(current));
    setMode("view");
  };

  const close = () => !saving && onClose();

  // Phones ask before throwing away typed text (Cancel or the phone's Back).
  // Desktop keeps its one-click Cancel.
  const leave = () => {
    if (saving || deleting) return;
    if (mode === "edit" && isPhone && dirty) setAsk("leave");
    else if (mode === "edit" && openInView) backToCard();
    else onClose();
  };
  const discard = () => {
    setAsk(null);
    if (openInView) backToCard();
    else onClose();
  };

  // Phone Back closes one level at a time: a question, the form (back to the
  // card), then the dialog. The only Back owner on the Contacts screen.
  useBackClose(1 + (mode === "edit" && openInView ? 1 : 0) + (ask ? 1 : 0), () => {
    if (ask) setAsk(null);
    else leave();
  });

  const handleSave = async () => {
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
    if (demoMode) {
      toast.info("Demo mode — contacts can't be saved.");
      return;
    }

    const payload = {
      email,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      company: form.company.trim(),
      variables: Object.fromEntries(
        variables
          .filter((v) => toCamelKey(v.key))
          .map((v) => [toCamelKey(v.key), v.value.trim()]),
      ),
    };

    setSaving(true);
    try {
      const result = isEdit
        ? await updateContactApi(current.id, payload)
        : await createContactApi(payload);
      toast.success(isEdit ? "Contact updated" : "Contact created");
      const saved = { ...current, ...payload };
      if (openInView) {
        setCurrent(saved);
        setForm(toForm(saved));
        setVariables(toRows(saved));
        setMode("view");
      }
      onSaved(result.data, saved);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(current);
    } finally {
      setDeleting(false);
      setAsk(null);
    }
  };

  const heading = isEdit ? "Edit contact" : "New contact";
  // Phones switch between the card and the form with a short cross-fade (as
  // iOS Contacts does on Edit). Desktop has no card, so no wrapper there.
  const Swap = openInView ? FadeIn : Fragment;
  const name = contactName(current);
  const custom = Object.entries(current?.variables || {});

  return (
    <>
      <Modal onClose={leave} width="520px" fullScreen>
        <Swap key={openInView ? mode : undefined}>
        {mode === "view" ? (
          // Phones only: the contact's card, every saved value in full.
          <>
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-surface px-1">
              <button
                type="button"
                onClick={onClose}
                className="flex h-11 items-center gap-0.5 rounded-md pl-1.5 pr-3 text-[15px] text-ink-2 active:bg-paper-2"
              >
                <FiChevronLeft size={20} aria-hidden="true" /> Contacts
              </button>
              <button
                type="button"
                onClick={() => setMode("edit")}
                className="h-11 rounded-md px-3 text-[15px] font-semibold text-ink active:bg-paper-2"
              >
                Edit
              </button>
            </header>
            <div className="flex-1 overflow-y-auto overscroll-contain bg-paper px-4 pb-6 pt-6">
              <div className="flex flex-col items-center text-center">
                <Avatar
                  name={name || current.email}
                  size="lg"
                  className="h-16! w-16! text-[20px]!"
                  fallback={<FiUser size={24} aria-hidden="true" />}
                />
                <h3
                  dir="auto"
                  className={`mt-3 text-[20px] font-semibold leading-tight [overflow-wrap:anywhere] ${
                    name ? "text-ink" : "text-ink-3"
                  }`}
                >
                  {name || "No name saved"}
                </h3>
                {current.company?.trim() && (
                  <p dir="auto" className="mt-1 text-[14px] text-ink-2 [overflow-wrap:anywhere]">
                    {current.company}
                  </p>
                )}
              </div>

              <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
                <CardField label="Email">
                  <span dir="ltr" className="font-mono text-[14px]">
                    {current.email}
                  </span>
                </CardField>
                <CardField label="Last contacted">{lastContacted(current.lastContactedAt)}</CardField>
              </div>

              <p className="label-caps mt-6 px-1">Custom variables</p>
              <div className="mt-2 overflow-hidden rounded-xl border border-line bg-surface">
                {custom.length ? (
                  custom.map(([key, value]) => (
                    <CardField key={key} label={<span className="font-mono">{`{{${key}}}`}</span>}>
                      {value != null && String(value).trim() ? <span dir="auto">{String(value)}</span> : <span className="text-ink-3">Empty</span>}
                    </CardField>
                  ))
                ) : (
                  <p className="px-4 py-3 text-[14px] text-ink-3">None yet. Tap Edit to add one.</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setAsk("delete")}
                className="mt-6 flex h-11 w-full items-center justify-center rounded-xl border border-line bg-surface text-[15px] font-medium text-bad active:bg-bad-tint"
              >
                Delete contact
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Phones: Cancel on the left, the main action on the right, as
                native contact editors do. Desktop header and footer unchanged. */}
            <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line px-2 md:hidden">
              <button
                type="button"
                onClick={leave}
                disabled={saving}
                className="h-11 rounded-md px-3 text-[15px] text-ink-2 active:bg-paper-2 disabled:opacity-45"
              >
                Cancel
              </button>
              <h3 className="truncate text-[15px] font-semibold text-ink">{heading}</h3>
              <Button
                variant="primary"
                onClick={handleSave}
                loading={saving}
                aria-label={isEdit ? "Save changes" : "Create contact"}
                className="relative mr-1 before:absolute before:-inset-1 before:content-['']"
              >
                {isEdit ? "Save" : "Create"}
              </Button>
            </header>

            <div className="hidden md:contents">
              <ModalHeader title={heading} onClose={close} />
            </div>

            <fieldset
              disabled={saving}
              className="flex flex-col gap-4 overflow-y-auto overscroll-contain px-5 py-5 max-md:flex-1 max-md:gap-5 max-md:px-4"
            >
              <div>
                <Label htmlFor="contact-email">Email</Label>
                <Input
                  id="contact-email"
                  inputMode="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@company.com"
                  className="font-mono max-md:h-11"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {BASIC_FIELDS.map(([key, label, maxLength]) => (
                  <div key={key} className={key === "company" ? "col-span-2" : "min-w-0"}>
                    <Label htmlFor={`contact-${key}`}>{label}</Label>
                    <Input
                      id={`contact-${key}`}
                      value={form[key]}
                      maxLength={maxLength}
                      autoCapitalize="words"
                      autoComplete="off"
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      className="max-md:h-11"
                    />
                  </div>
                ))}
              </div>

              <div>
                <Label hint={<span className="max-md:hidden">Fill {"{{placeholders}}"} in your emails</span>}>
                  Custom variables
                </Label>
                <p className="-mt-0.5 mb-2.5 text-[12.5px] text-ink-3 md:hidden">
                  Fill {"{{placeholders}}"} in your emails.
                </p>
                <div ref={variablesRef} className="flex flex-col gap-2">
                  {variables.map((v, i) => (
                    // Phones: name above value in a small card (side by side
                    // leaves ~80px per field at 320px). Desktop: one row.
                    <div
                      key={i}
                      data-variable
                      className="flex items-center gap-2 max-md:items-start max-md:gap-1 max-md:rounded-lg max-md:border max-md:border-line max-md:bg-paper max-md:p-2"
                    >
                      <div className="contents max-md:flex max-md:min-w-0 max-md:flex-1 max-md:flex-col max-md:gap-1.5">
                        <Input
                          value={v.key}
                          maxLength={LIMITS.variableKey}
                          onChange={(e) => updateVariable(i, "key", e.target.value)}
                          placeholder="Name, e.g. role"
                          aria-label="Variable name"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          className="w-2/5 font-mono max-md:h-11 max-md:w-full"
                        />
                        <Input
                          value={v.value}
                          maxLength={LIMITS.variableValue}
                          onChange={(e) => updateVariable(i, "value", e.target.value)}
                          placeholder="Value"
                          aria-label="Variable value"
                          className="max-md:h-11"
                        />
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        icon={FiTrash2}
                        onClick={() => setVariables((rows) => rows.filter((_, j) => j !== i))}
                        aria-label="Remove variable"
                        className="hover:text-bad! max-md:h-11 max-md:w-11 max-md:active:text-bad"
                      />
                    </div>
                  ))}
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={FiPlus}
                    onClick={addVariable}
                    className="self-start max-md:-ml-2 max-md:h-11 max-md:text-[14px]"
                  >
                    Add variable
                  </Button>
                </div>
              </div>
            </fieldset>

            <div className="hidden md:contents">
              <ModalFooter>
                <Button onClick={close} disabled={saving}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleSave} loading={saving}>
                  {isEdit ? "Save changes" : "Create contact"}
                </Button>
              </ModalFooter>
            </div>
          </>
        )}
        </Swap>
      </Modal>

      {ask === "leave" && (
        <ConfirmDialog
          title={isEdit ? "Discard changes?" : "Discard this contact?"}
          message={isEdit ? "Your edits to this contact won't be saved." : "What you typed won't be saved."}
          confirmLabel="Discard"
          cancelLabel="Keep editing"
          danger
          onConfirm={discard}
          onClose={() => setAsk(null)}
        />
      )}
      {ask === "delete" && (
        <ConfirmDialog
          title="Delete contact?"
          message={`${current.email} and their saved values will be removed. Emails you already sent are not affected.`}
          confirmLabel="Delete"
          danger
          loading={deleting}
          onConfirm={handleDelete}
          onClose={() => !deleting && setAsk(null)}
        />
      )}
    </>
  );
};

export default ContactModal;
