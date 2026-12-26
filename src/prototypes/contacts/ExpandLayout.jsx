// Layout 3, "Expand": axis = stay on the list. Rows are light (name, company);
// a tap unfolds the contact in place with every saved value and Edit / Delete,
// so checking what {{role}} says for someone never leaves the list. The "+"
// opens a bottom sheet (a short choice): New contact or Import CSV. The next
// page loads by itself at the end of the list.
import { useEffect, useRef, useState } from "react";
import { FiChevronDown, FiEdit3, FiPlus, FiSearch, FiTrash2, FiUpload, FiUser, FiUsers } from "react-icons/fi";
import Avatar from "../../components/common/Avatar.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import { Input } from "../../components/common/Field.jsx";
import { formatCount } from "../../utils/recipient.js";
import ContactForm from "./ContactForm.jsx";
import { PAGE_SIZE, daysAgoLabel, fullName, useLayer, useProtoContacts } from "./shared.js";

const AddSheet = ({ onClose, onNew, onImport }) => {
  useLayer(true, onClose);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  const item = "flex h-14 w-full items-center gap-3 rounded-xl px-4 text-left text-[15px] text-ink active:bg-paper-2";
  return (
    <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true" aria-label="Add contacts">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/40" />
      <div className="relative w-full animate-rise rounded-t-2xl bg-surface px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2">
        <div className="mx-auto mb-2 h-1 w-9 rounded-full bg-line-strong" aria-hidden="true" />
        <button type="button" className={item} onClick={onNew}>
          <FiUser size={18} className="text-ink-3" /> New contact
        </button>
        <button type="button" className={item} onClick={onImport}>
          <FiUpload size={18} className="text-ink-3" />
          <span className="flex flex-col">
            Import CSV
            <span className="text-[12.5px] text-ink-3">One row per person, with an email column</span>
          </span>
        </button>
        <button type="button" onClick={onClose} className="mt-1 h-12 w-full rounded-xl border border-line text-[15px] font-medium text-ink-2 active:bg-paper-2">
          Cancel
        </button>
      </div>
    </div>
  );
};

const Row = ({ contact, open, onToggle, onEdit, onDelete }) => {
  const name = fullName(contact);
  const custom = Object.entries(contact.variables || {});
  return (
    <li className="border-b border-line last:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-100 active:bg-paper"
      >
        <Avatar name={name || contact.email} size="md" fallback={<FiUser size={14} aria-hidden="true" />} />
        <span className="flex min-w-0 flex-1 flex-col">
          {name ? (
            <span dir="auto" className="line-clamp-2 text-[15px] leading-5 text-ink [overflow-wrap:anywhere]">{name}</span>
          ) : (
            <span className="flex min-w-0 font-mono text-[14px] leading-5 text-ink">
              <EmailText email={contact.email} />
            </span>
          )}
          {contact.company && <span dir="auto" className="truncate text-[13px] leading-5 text-ink-3">{contact.company}</span>}
        </span>
        <FiChevronDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 text-ink-3 transition-transform duration-200 ease-out motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="animate-rise px-4 pb-4 pl-[3.75rem]">
          <p dir="ltr" className="font-mono text-[13px] text-ink-2 [overflow-wrap:anywhere]">{contact.email}</p>
          <p className="mt-0.5 text-[12.5px] text-ink-3">{daysAgoLabel(contact.lastContactedAt)}</p>
          {custom.length > 0 && (
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-paper px-3 py-2 text-[13px]">
              {custom.map(([key, value]) => (
                <div key={key} className="contents">
                  <dt className="font-mono text-ink-3">{key}</dt>
                  <dd dir="auto" className="min-w-0 text-ink [overflow-wrap:anywhere]">{value || "—"}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={onEdit} className="flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-surface text-[14px] font-medium text-ink active:bg-paper-2">
              <FiEdit3 size={15} /> Edit
            </button>
            <button type="button" onClick={onDelete} className="flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-surface text-[14px] font-medium text-bad active:bg-bad-tint">
              <FiTrash2 size={15} /> Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
};

const DeleteConfirm = ({ contact, onClose, onConfirm }) => {
  useLayer(true, onClose);
  return (
    <ConfirmDialog
      title="Delete contact?"
      message={`${contact.email} and their saved values will be removed. Emails you already sent are not affected.`}
      confirmLabel="Delete"
      danger
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
};

const ExpandLayout = () => {
  const { matches, total, search, setSearch, save, remove, importCsv } = useProtoContacts();
  const [shown, setShown] = useState(PAGE_SIZE);
  const [openId, setOpenId] = useState(null);
  const [sheet, setSheet] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const endRef = useRef(null);
  const visible = matches.slice(0, shown);
  const hasMore = visible.length < matches.length;

  // Next page when the end of the list comes into view (simulated fetch).
  useEffect(() => {
    if (!hasMore || !endRef.current) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setLoadingMore(true);
      setTimeout(() => {
        setShown((n) => n + PAGE_SIZE);
        setLoadingMore(false);
      }, 600);
    });
    io.observe(endRef.current);
    return () => io.disconnect();
  }, [hasMore, shown]);

  return (
    <div className="flex flex-col pb-5">
      <div className="sticky -top-5 z-10 -mx-4 flex items-center gap-2 border-b border-line bg-paper px-4 pb-3 pt-2">
        <div className="relative min-w-0 flex-1">
          <FiSearch size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setShown(PAGE_SIZE);
            }}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            placeholder="Search"
            aria-label="Search contacts"
            enterKeyHint="search"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="h-11! rounded-full! border-transparent! bg-paper-2! pl-9"
          />
        </div>
        <button
          type="button"
          onClick={() => setSheet(true)}
          aria-label="Add contacts"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-transform duration-100 active:scale-95"
        >
          <FiPlus size={20} />
        </button>
      </div>

      <p className="mt-3 flex items-baseline justify-between px-1 text-[12.5px] text-ink-3">
        <span className="label-caps">{search.trim() ? `${formatCount(matches.length)} found` : `${formatCount(total)} contacts`}</span>
        <span>Tap one to see its values</span>
      </p>

      <div className="mt-2 overflow-hidden rounded-xl border border-line bg-surface">
        {visible.length ? (
          <ul>
            {visible.map((c) => (
              <Row
                key={c.id}
                contact={c}
                open={openId === c.id}
                onToggle={() => setOpenId(openId === c.id ? null : c.id)}
                onEdit={() => setEditing(c)}
                onDelete={() => setDeleting(c)}
              />
            ))}
          </ul>
        ) : search ? (
          <EmptyState icon={FiSearch} title={`No contacts match “${search.trim()}”`} description="Try a different email, name or company." />
        ) : (
          <EmptyState icon={FiUsers} title="No contacts yet" description="Contacts are saved when you send personalized emails. Tap + to add one." />
        )}
      </div>
      {hasMore && (
        <div ref={endRef} className="flex h-14 items-center justify-center text-[13px] text-ink-3" aria-live="polite">
          {loadingMore ? "Loading more…" : ""}
        </div>
      )}

      {sheet && (
        <AddSheet
          onClose={() => setSheet(false)}
          onNew={() => {
            setSheet(false);
            setEditing("new");
          }}
          onImport={() => {
            setSheet(false);
            importCsv();
          }}
        />
      )}
      {editing && <ContactForm contact={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSave={save} />}
      {deleting && (
        <DeleteConfirm
          contact={deleting}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            remove(deleting);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
};

export default ExpandLayout;
