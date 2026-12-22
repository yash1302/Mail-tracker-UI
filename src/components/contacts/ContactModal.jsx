import { useState } from "react";
import { FiPlus, FiRefreshCw, FiTrash2, FiX } from "react-icons/fi";
import isEmail from "validator/lib/isEmail";
import { toast } from "react-toastify";
import Modal from "../common/Modal.jsx";
import { createContactApi, updateContactApi } from "../../utils/api.utils.js";
import { toCamelKey } from "../../utils/personalization.js";

const labelClass =
  "text-[10.5px] font-bold text-slate-400 uppercase tracking-[0.05em] block mb-[6px]";
const inputClass =
  "w-full border border-slate-200 rounded-[9px] px-[11px] py-[8px] text-[13px] text-slate-700 outline-none focus:border-indigo-500 disabled:opacity-50 disabled:bg-slate-50";

const BASIC_FIELDS = [
  ["firstName", "First name"],
  ["lastName", "Last name"],
  ["company", "Company"],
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
      <div className="flex items-center justify-between px-[22px] py-[16px] border-b border-slate-100">
        <h2 className="text-[15px] font-bold text-slate-900">
          {isEdit ? "Edit Contact" : "New Contact"}
        </h2>
        <button
          onClick={close}
          aria-label="Close"
          className="p-[4px] rounded-md text-slate-400 hover:bg-slate-100 cursor-pointer"
        >
          <FiX size={16} />
        </button>
      </div>

      <fieldset
        disabled={saving}
        className="px-[22px] py-[18px] flex flex-col gap-[14px] max-h-[65vh] overflow-y-auto"
      >
        <div>
          <label className={labelClass}>Email</label>
          <input
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="name@company.com"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-[10px]">
          {BASIC_FIELDS.map(([key, label]) => (
            <div key={key} className={key === "company" ? "col-span-2" : ""}>
              <label className={labelClass}>{label}</label>
              <input
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className={inputClass}
              />
            </div>
          ))}
        </div>

        <div>
          <label className={labelClass}>Custom variables</label>
          <div className="flex flex-col gap-[6px]">
            {variables.map((v, i) => (
              <div key={i} className="flex items-center gap-[6px]">
                <input
                  value={v.key}
                  onChange={(e) => updateVariable(i, "key", e.target.value)}
                  placeholder="Name, e.g. role"
                  className={`${inputClass} w-[40%]`}
                />
                <input
                  value={v.value}
                  onChange={(e) => updateVariable(i, "value", e.target.value)}
                  placeholder="Value"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => setVariables((rows) => rows.filter((_, j) => j !== i))}
                  aria-label="Remove variable"
                  className="p-[7px] rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
                >
                  <FiTrash2 size={13} />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setVariables((rows) => [...rows, { key: "", value: "" }])}
              className="self-start flex items-center gap-[4px] text-[12px] font-semibold text-indigo-500 hover:text-indigo-600 cursor-pointer"
            >
              <FiPlus size={12} /> Add variable
            </button>
          </div>
        </div>
      </fieldset>

      <div className="flex justify-end gap-[8px] px-[22px] py-[14px] border-t border-slate-100 bg-slate-50">
        <button
          onClick={close}
          disabled={saving}
          className="px-[16px] py-[8px] text-[13px] font-medium border border-slate-200 rounded-[10px] text-slate-600 hover:bg-white cursor-pointer disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-[6px] px-[16px] py-[8px] text-[13px] font-semibold rounded-[10px] bg-indigo-500 text-white hover:bg-indigo-600 cursor-pointer disabled:opacity-60"
        >
          {saving && <FiRefreshCw size={13} className="animate-spin" />}
          {isEdit ? "Save Changes" : "Create Contact"}
        </button>
      </div>
    </Modal>
  );
};

export default ContactModal;
