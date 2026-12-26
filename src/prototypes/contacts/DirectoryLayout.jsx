// Layout 1, "Directory": axis = drill in. Like the iOS and Android Contacts
// apps, a row opens the contact's card (read view); Edit sits top right on
// the card, Delete at its foot. New is in reach at the top of the list.
import { useState } from "react";
import { FiChevronLeft, FiChevronRight, FiPlus, FiSearch, FiUpload, FiUser, FiUsers } from "react-icons/fi";
import Avatar from "../../components/common/Avatar.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Menu from "../../components/common/Menu.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import { Input } from "../../components/common/Field.jsx";
import { formatCount, fullDate } from "../../utils/recipient.js";
import ContactForm from "./ContactForm.jsx";
import { PAGE_SIZE, daysAgoLabel, fullName, useLayer, useProtoContacts } from "./shared.js";

const Row = ({ contact, onOpen }) => {
  const name = fullName(contact);
  return (
    <li className="border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={() => onOpen(contact)}
        className="flex w-full items-center gap-3 py-2.5 pl-4 pr-3 text-left transition-colors duration-100 active:bg-paper"
      >
        <Avatar name={name || contact.email} size="lg" fallback={<FiUser size={16} aria-hidden="true" />} />
        <span className="flex min-w-0 flex-1 flex-col">
          {name ? (
            <span dir="auto" className="line-clamp-2 text-[15px] font-medium leading-5 text-ink [overflow-wrap:anywhere]">
              {name}
            </span>
          ) : (
            <span className="flex min-w-0 font-mono text-[14px] font-medium leading-5 text-ink">
              <EmailText email={contact.email} />
            </span>
          )}
          <span dir="auto" className="truncate text-[13px] leading-5 text-ink-3">
            {contact.company || (name ? "" : "No name saved")}
          </span>
        </span>
        <FiChevronRight size={16} className="shrink-0 text-ink-3" aria-hidden="true" />
      </button>
    </li>
  );
};

const Field = ({ label, children }) => (
  <div className="border-b border-line px-4 py-3 last:border-b-0">
    <p className="text-[12px] text-ink-3">{label}</p>
    <div className="mt-0.5 text-[15px] text-ink [overflow-wrap:anywhere]">{children}</div>
  </div>
);

// The contact's card: a pushed full-screen view, as native Contacts opens one.
const ContactCard = ({ contact, onBack, onEdit, onDelete }) => {
  const [askDelete, setAskDelete] = useState(false);
  useLayer(true, onBack);
  useLayer(askDelete, () => setAskDelete(false));
  const name = fullName(contact);
  const custom = Object.entries(contact.variables || {});
  return (
    <div role="dialog" aria-modal="true" aria-label={name || contact.email} className="proto-push fixed inset-0 z-40 flex flex-col bg-paper">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-surface px-1 pt-[env(safe-area-inset-top)]">
        <button type="button" onClick={onBack} className="flex h-11 items-center gap-0.5 rounded-md pl-1.5 pr-3 text-[15px] text-ink-2 active:bg-paper-2">
          <FiChevronLeft size={20} /> Contacts
        </button>
        <button type="button" onClick={onEdit} className="h-11 rounded-md px-3 text-[15px] font-semibold text-ink active:bg-paper-2">
          Edit
        </button>
      </header>
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-6">
        <div className="flex flex-col items-center text-center">
          <Avatar name={name || contact.email} size="lg" className="h-16! w-16! text-[20px]!" fallback={<FiUser size={24} aria-hidden="true" />} />
          <p dir="auto" className="mt-3 line-clamp-2 text-[20px] font-semibold leading-tight text-ink [overflow-wrap:anywhere]">
            {name || "No name saved"}
          </p>
          {contact.company && <p dir="auto" className="mt-1 text-[14px] text-ink-2 [overflow-wrap:anywhere]">{contact.company}</p>}
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
          <Field label="Email">
            <span dir="ltr" className="font-mono text-[14px]">{contact.email}</span>
          </Field>
          <Field label="Last contacted">
            {contact.lastContactedAt ? `${fullDate(contact.lastContactedAt)} · ${daysAgoLabel(contact.lastContactedAt).replace("Contacted ", "")}` : "Never"}
          </Field>
        </div>

        <p className="label-caps mt-6 px-1">Custom variables</p>
        <div className="mt-2 overflow-hidden rounded-xl border border-line bg-surface">
          {custom.length ? (
            custom.map(([key, value]) => (
              <Field key={key} label={<span className="font-mono">{`{{${key}}}`}</span>}>
                <span dir="auto">{value || <span className="text-ink-3">Empty</span>}</span>
              </Field>
            ))
          ) : (
            <p className="px-4 py-3 text-[14px] text-ink-3">None yet. Tap Edit to add one.</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAskDelete(true)}
          className="mt-6 flex h-11 w-full items-center justify-center rounded-xl border border-line bg-surface text-[15px] font-medium text-bad active:bg-bad-tint"
        >
          Delete contact
        </button>
      </div>
      {askDelete && (
        <ConfirmDialog
          title="Delete contact?"
          message={`${contact.email} and their saved values will be removed. Emails you already sent are not affected.`}
          confirmLabel="Delete"
          danger
          onConfirm={() => onDelete(contact)}
          onClose={() => setAskDelete(false)}
        />
      )}
    </div>
  );
};

const DirectoryLayout = () => {
  const { all, matches, total, search, setSearch, save, remove, importCsv } = useProtoContacts();
  const [shown, setShown] = useState(PAGE_SIZE);
  const [openId, setOpenId] = useState(null);
  const [editing, setEditing] = useState(null); // contact | "new"
  const open = all.find((c) => c.id === openId);
  const visible = matches.slice(0, shown);
  const more = matches.length - visible.length;

  return (
    <div className="flex flex-col pb-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] text-ink-3">
          <span className="font-medium text-ink-2 tabular-nums">{formatCount(total)}</span> contacts
        </p>
        <div className="flex shrink-0 items-center gap-1">
          <Menu
            label="More contact actions"
            items={[{ label: "Import CSV", icon: FiUpload, onSelect: importCsv }]}
            triggerClassName="relative before:absolute before:-inset-[5px] before:content-['']"
          />
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="-mr-1 flex h-11 items-center gap-1.5 rounded-md px-2.5 text-[14px] font-medium text-ink active:bg-paper-2"
          >
            <FiPlus size={17} /> New
          </button>
        </div>
      </div>

      <div className="sticky -top-5 z-10 -mx-4 mt-2 border-b border-line bg-paper px-4 pb-3 pt-2">
        <div className="relative">
          <FiSearch size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setShown(PAGE_SIZE);
            }}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            placeholder="Search contacts"
            aria-label="Search contacts"
            enterKeyHint="search"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="h-11! pl-9"
          />
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">
        {visible.length ? (
          <ul>
            {visible.map((c) => (
              <Row key={c.id} contact={c} onOpen={(row) => setOpenId(row.id)} />
            ))}
          </ul>
        ) : search ? (
          <EmptyState icon={FiSearch} title={`No contacts match “${search.trim()}”`} description="Try a different email, name or company." />
        ) : (
          <EmptyState icon={FiUsers} title="No contacts yet" description="Contacts are saved when you send personalized emails. Tap New to add one." />
        )}
      </div>
      {more > 0 && (
        <button
          type="button"
          onClick={() => setShown((n) => n + PAGE_SIZE)}
          className="mt-3 h-11 rounded-xl border border-line bg-surface text-[14px] font-medium text-ink-2 active:bg-paper-2"
        >
          Show {formatCount(Math.min(more, PAGE_SIZE))} more
        </button>
      )}

      {open && (
        <ContactCard
          contact={open}
          onBack={() => setOpenId(null)}
          onEdit={() => setEditing(open)}
          onDelete={(c) => {
            remove(c);
            setOpenId(null);
          }}
        />
      )}
      {editing && (
        <ContactForm contact={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSave={save} />
      )}
    </div>
  );
};

export default DirectoryLayout;
