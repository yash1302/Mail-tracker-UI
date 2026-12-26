import { useState } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import isEmail from "validator/lib/isEmail";
import { toast } from "react-toastify";
import Modal, { ModalFooter, ModalHeader } from "../common/Modal.jsx";
import Button from "../common/Button.jsx";
import { Input, Label } from "../common/Field.jsx";
import { createContactApi, updateContactApi } from "../../utils/api.utils.js";
import { toCamelKey } from "../../utils/personalization.js";
import { LIMITS } from "../../utils/limits.js";

const BASIC_FIELDS = [
  ["firstName", "First name", LIMITS.name],
  ["lastName", "Last name", LIMITS.name],
  ["company", "Company", LIMITS.company],
];

const ContactModal = ({ contact, onClose, onSaved }) => {
  const isEdit = !!contact;
  const [form, setForm] = useState({
    email: contact?.email || "",
    firstName: contact?.firstName || "",
    lastName: contact?.lastName || "",
    company: contact?.company || "",
  });
  const [variables, setVariables] = useState(
    Object.entries(contact?.variables || {}).map(([key, value]) => ({ key, value })),
  );
  const [saving, setSaving] = useState(false);

  const updateVariable = (index, field, value) =>
    setVariables((rows) => rows.map((r, i) => (i === index ? { ...r, [field]: value } : r)));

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
        ? await updateContactApi(contact.id, payload)
        : await createContactApi(payload);
      toast.success(isEdit ? "Contact updated" : "Contact created");
      onSaved(result.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const close = () => !saving && onClose();

  return (
    <Modal onClose={close} width="520px">
      <ModalHeader title={isEdit ? "Edit contact" : "New contact"} onClose={close} />

      <fieldset disabled={saving} className="flex flex-col gap-4 overflow-y-auto px-5 py-5">
        <div>
          <Label htmlFor="contact-email">Email</Label>
          <Input
            id="contact-email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="name@company.com"
            className="font-mono"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {BASIC_FIELDS.map(([key, label, maxLength]) => (
            <div key={key} className={key === "company" ? "col-span-2" : ""}>
              <Label htmlFor={`contact-${key}`}>{label}</Label>
              <Input
                id={`contact-${key}`}
                value={form[key]}
                maxLength={maxLength}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}
        </div>

        <div>
          <Label hint="Fill {{placeholders}} in your emails">Custom variables</Label>
          <div className="flex flex-col gap-2">
            {variables.map((v, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input
                  value={v.key}
                  maxLength={LIMITS.variableKey}
                  onChange={(e) => updateVariable(i, "key", e.target.value)}
                  placeholder="Name, e.g. role"
                  aria-label="Variable name"
                  className="w-2/5 font-mono"
                />
                <Input
                  value={v.value}
                  maxLength={LIMITS.variableValue}
                  onChange={(e) => updateVariable(i, "value", e.target.value)}
                  placeholder="Value"
                  aria-label="Variable value"
                />
                <Button
                  size="icon"
                  variant="ghost"
                  icon={FiTrash2}
                  onClick={() => setVariables((rows) => rows.filter((_, j) => j !== i))}
                  aria-label="Remove variable"
                  className="hover:text-bad!"
                />
              </div>
            ))}
            <Button
              size="sm"
              variant="ghost"
              icon={FiPlus}
              onClick={() => setVariables((rows) => [...rows, { key: "", value: "" }])}
              className="self-start"
            >
              Add variable
            </Button>
          </div>
        </div>
      </fieldset>

      <ModalFooter>
        <Button onClick={close} disabled={saving}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSave} loading={saving}>
          {isEdit ? "Save changes" : "Create contact"}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default ContactModal;
