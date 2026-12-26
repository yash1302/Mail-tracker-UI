// Layout 2, "Dense": axis = tap to edit, information-dense rows. The row
// shows what desktop's columns show (company, address, variables, last
// contacted) and a tap opens the edit form straight away, with Delete at its
// foot. "New contact" is an extended action button above the tab bar, as in
// Google Contacts; Import sits in the search bar's •••.
import { useState } from "react";
import { FiChevronLeft, FiChevronRight, FiPlus, FiSearch, FiUpload, FiUser, FiUsers } from "react-icons/fi";
import Avatar from "../../components/common/Avatar.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Menu from "../../components/common/Menu.jsx";
import { Input } from "../../components/common/Field.jsx";
import { formatCount } from "../../utils/recipient.js";
import ContactForm from "./ContactForm.jsx";
import { PAGE_SIZE, fullName, useProtoContacts } from "./shared.js";

const CHIPS = 2;

const ageLabel = (iso) => {
  if (!iso) return "never";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return days <= 0 ? "today" : `${days}d`;
};

const Row = ({ contact, onOpen }) => {
  const name = fullName(contact);
  const custom = Object.entries(contact.variables || {});
  return (
    <li className="border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={() => onOpen(contact)}
        className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors duration-100 active:bg-paper"
      >
        <Avatar name={name || contact.email} size="sm" fallback={<FiUser size={13} aria-hidden="true" />} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-start justify-between gap-2">
            <span dir="auto" className="line-clamp-2 min-w-0 text-[14px] font-medium leading-5 text-ink [overflow-wrap:anywhere]">
              {name || contact.company || <span className="text-ink-2">No name saved</span>}
              {name && contact.company && <span className="font-normal text-ink-3"> · {contact.company}</span>}
            </span>
            <span className="shrink-0 font-mono text-[11.5px] leading-5 text-ink-3 tabular-nums">
              <span className="sr-only">Last contacted </span>
              {ageLabel(contact.lastContactedAt)}
            </span>
          </span>
          <span className="flex min-w-0 font-mono text-[12px] text-ink-3">
            <EmailText email={contact.email} />
          </span>
          {custom.length > 0 && (
            <span className="mt-1 flex min-w-0 gap-1">
              {custom.slice(0, CHIPS).map(([key, value]) => (
                <span key={key} className="min-w-0 truncate rounded border border-line bg-paper px-1.5 font-mono text-[11px] leading-5 text-ink-2">
                  <span className="text-ink-3">{key}</span> {value}
                </span>
              ))}
              {custom.length > CHIPS && (
                <span className="shrink-0 rounded border border-line px-1.5 font-mono text-[11px] leading-5 text-ink-3">
                  +{custom.length - CHIPS}
                </span>
              )}
            </span>
          )}
        </span>
      </button>
    </li>
  );
};

const QuickEditLayout = () => {
  const { matches, total, search, setSearch, save, remove, importCsv } = useProtoContacts();
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = matches.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    // Room at the bottom so the last row clears the floating button.
    <div className="flex flex-col pb-24">
      <div className="sticky -top-5 z-10 -mx-4 flex items-center gap-1 border-b border-line bg-paper px-4 pb-3 pt-2">
        <div className="relative min-w-0 flex-1">
          <FiSearch size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            placeholder={`Search ${formatCount(total)} contacts`}
            aria-label="Search contacts"
            enterKeyHint="search"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="h-11! pl-9"
          />
        </div>
        <span className="flex w-11 shrink-0 justify-center">
          <Menu
            label="More contact actions"
            items={[{ label: "Import CSV", icon: FiUpload, onSelect: importCsv }]}
            triggerClassName="relative before:absolute before:-inset-[5px] before:content-['']"
          />
        </span>
      </div>

      <p className="mt-3 text-[12.5px] text-ink-3">Tap a contact to edit it. Saved values fill {"{{placeholders}}"}.</p>

      <div className="mt-2 overflow-hidden rounded-xl border border-line bg-surface">
        {visible.length ? (
          <ul>
            {visible.map((c) => (
              <Row key={c.id} contact={c} onOpen={setEditing} />
            ))}
          </ul>
        ) : search ? (
          <EmptyState icon={FiSearch} title={`No contacts match “${search.trim()}”`} description="Try a different email, name or company." />
        ) : (
          <EmptyState icon={FiUsers} title="No contacts yet" description="Contacts are saved when you send personalized emails." />
        )}
      </div>

      {pageCount > 1 && (
        <div className="mt-3 flex items-center justify-between rounded-xl border border-line bg-surface p-1">
          <button
            type="button"
            onClick={() => setPage(current - 1)}
            disabled={current <= 1}
            aria-label="Previous page"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-2 active:bg-paper-2 disabled:opacity-40"
          >
            <FiChevronLeft size={18} />
          </button>
          <span className="font-mono text-[13px] text-ink-2 tabular-nums">
            Page {formatCount(current)} of {formatCount(pageCount)}
          </span>
          <button
            type="button"
            onClick={() => setPage(current + 1)}
            disabled={current >= pageCount}
            aria-label="Next page"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-2 active:bg-paper-2 disabled:opacity-40"
          >
            <FiChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Above the tab bar (DESIGN rule for anything fixed to the bottom). */}
      <button
        type="button"
        onClick={() => setEditing("new")}
        className="fixed bottom-[calc(1rem+3.5rem+env(safe-area-inset-bottom))] right-4 z-20 flex h-12 items-center gap-2 rounded-2xl bg-ink pl-4 pr-5 text-[15px] font-medium text-white shadow-[0_8px_24px_rgb(23_23_26/0.24)] transition-transform duration-100 active:scale-[0.97]"
      >
        <FiPlus size={18} /> New contact
      </button>

      {editing && (
        <ContactForm
          contact={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={save}
          onDelete={remove}
        />
      )}
    </div>
  );
};

export default QuickEditLayout;
