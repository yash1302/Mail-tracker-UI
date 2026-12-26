import { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiEdit3,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUpload,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { userContext } from "../context/userContext.js";
import {
  bulkUpsertContactsApi,
  deleteContactApi,
  getContactsApi,
} from "../utils/api.utils.js";
import { matchKey } from "../utils/personalization.js";
import useSheetParser from "../hooks/useSheetParser.js";
import ContactModal from "../components/contacts/ContactModal.jsx";
import ConfirmDialog from "../components/common/ConfirmDialog.jsx";
import { SheetSummary } from "../components/personalize/SheetUpload.jsx";
import Panel from "../components/common/Panel.jsx";
import Button from "../components/common/Button.jsx";
import Avatar from "../components/common/Avatar.jsx";
import Skeleton from "../components/common/Skeleton.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import { Input } from "../components/common/Field.jsx";
import EmailText from "../components/common/EmailText.jsx";
import Menu from "../components/common/Menu.jsx";
import { formatCount, shortDate } from "../utils/recipient.js";
import { devContactsPage, useDevContactsState } from "../dev/contactFixtures.js";
import { ContactDataToggle } from "../dev/ScheduledDataToggle.jsx";

const PHONE = "(max-width: 767.98px)";
// Name cells that hold only spaces (from a sheet) count as no name.
const contactName = (c) => [c.firstName?.trim(), c.lastName?.trim()].filter(Boolean).join(" ");

const PAGE_SIZE = 20;
// Phones: the search and how far the list was loaded live for the session, so
// coming back from another tab lands on the same list (and the tab bar's scroll
// memory on the same row). Resets on reload, like the follow-ups segment.
const phoneMemory = { search: "", pages: 1 };
// Fixed layout: widths come from the header so a long email truncates instead
// of pushing Edit/Delete off the row. Secondary columns drop out as the
// panel narrows.
const NAME = "hidden @min-[720px]:table-cell";
const COMPANY = "hidden @min-[880px]:table-cell";
const VARIABLES = "hidden @min-[1040px]:table-cell";
const CONTACTED = "hidden @min-[560px]:table-cell";
const CELL_CLASSES = ["", NAME, COMPANY, VARIABLES, CONTACTED, ""];
const COLUMNS = [
  ["Email", ""],
  ["Name", `w-[160px] ${NAME}`],
  ["Company", `w-[160px] ${COMPANY}`],
  ["Custom variables", `w-[248px] ${VARIABLES}`],
  ["Last contacted", `w-[128px] ${CONTACTED}`],
  ["", "w-[104px]"],
];
// Custom variable chips shown before collapsing the rest into "+N".
const MAX_CHIPS = 3;
const BASIC_KEYS = ["firstname", "lastname", "company"];

const toContact = ({ email, variables = {} }) => {
  const contact = { email, variables: {} };
  Object.entries(variables).forEach(([key, value]) => {
    if (BASIC_KEYS.includes(matchKey(key))) {
      contact[{ firstname: "firstName", lastname: "lastName", company: "company" }[matchKey(key)]] = value;
    } else {
      contact.variables[key] = value;
    }
  });
  return contact;
};

const ShimmerRows = () =>
  Array.from({ length: 6 }).map((_, i) => (
    <tr key={i} className="border-b border-line">
      {CELL_CLASSES.map((className, j) => (
        <td key={j} className={`px-4 py-3.5 ${className}`}>
          {j < COLUMNS.length - 1 && <Skeleton className="h-3 w-3/4" />}
        </td>
      ))}
    </tr>
  ));

const FullRow = ({ children }) => (
  <tr>
    <td colSpan={COLUMNS.length}>{children}</td>
  </tr>
);

// Phones: a contacts-app row. The whole row opens the contact's card.
const PhoneRow = ({ contact, onOpen }) => {
  const name = contactName(contact);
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
            {contact.company?.trim() || (name ? "" : "No name saved")}
          </span>
        </span>
        <FiChevronRight size={16} className="shrink-0 text-ink-3" aria-hidden="true" />
      </button>
    </li>
  );
};

const PhoneSkeletonRows = () =>
  Array.from({ length: 6 }).map((_, i) => (
    <li key={i} className="flex items-center gap-3 border-b border-line py-2.5 pl-4 pr-3 last:border-b-0">
      <Skeleton className="h-10 w-10 rounded-md" />
      <span className="flex flex-1 flex-col gap-2 py-0.5">
        <Skeleton className="h-3.5 w-2/5" />
        <Skeleton className="h-3 w-1/4" />
      </span>
    </li>
  ));

const Contacts = () => {
  const { demoMode } = useContext(userContext);
  // Phones show one growing list ("Show 20 more" appends the next page);
  // desktop pages through it.
  const [isPhone] = useState(() => window.matchMedia(PHONE).matches);
  // Dev-only ?contacts=<state> sample data stands in for the API.
  const devState = useDevContactsState();
  const [contacts, setContacts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(() => (isPhone ? phoneMemory.pages : 1));
  const [search, setSearch] = useState(() => (isPhone ? phoneMemory.search : ""));
  const [query, setQuery] = useState(() => (isPhone ? phoneMemory.search.trim() : ""));
  const [isLoading, setIsLoading] = useState(false);
  // Phones: "Show 20 more" fetches only the next page; any other load fetches
  // every page shown so far, so a refresh never drops or repeats rows.
  const [loadingMore, setLoadingMore] = useState(false);
  const moreRef = useRef(false);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importSummary, setImportSummary] = useState(null);
  const fileRef = useRef(null);
  const phoneSearchRef = useRef(null);
  const { parsing, parse } = useSheetParser();

  // Phones: a search that matches the loaded one (the remembered search on
  // return) keeps the loaded pages. Desktop resets to page 1 on every edit, as before.
  const queryRef = useRef(query);
  queryRef.current = query;
  useEffect(() => {
    const next = search.trim();
    if (isPhone && next === queryRef.current) return;
    const timer = setTimeout(() => {
      setQuery(next);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [isPhone, search]);

  useEffect(() => {
    if (!isPhone) return;
    phoneMemory.search = search;
    phoneMemory.pages = page;
  }, [isPhone, search, page]);

  const fetchContacts = useCallback(async () => {
    const dev = import.meta.env.DEV && devState;
    if (demoMode && !dev) return;
    const append = isPhone && moreRef.current && page > 1;
    moreRef.current = false;
    // Desktop: the one page. Phones: the next page, or pages 1..page.
    const first = isPhone && !append ? 1 : page;
    setIsLoading(true);
    setError(null);
    try {
      const results = await Promise.all(
        Array.from({ length: page - first + 1 }, (_, i) => {
          const params = { search: query, page: first + i, limit: PAGE_SIZE };
          return dev ? devContactsPage(dev, params) : getContactsApi(params);
        }),
      );
      const items = results.flatMap((result) => result.data?.items || []);
      setContacts((list) => (append ? [...list, ...items] : items));
      setTotal(results.at(-1).data?.total || 0);
    } catch (err) {
      if (append) toast.error(err.message);
      else setError(err.message);
    } finally {
      setIsLoading(false);
      setLoadingMore(false);
    }
  }, [demoMode, devState, isPhone, query, page]);

  const showMore = () => {
    moreRef.current = true;
    setLoadingMore(true);
    setPage(page + 1);
  };

  // Phones: back to the first page (refetch) without losing the list first.
  const reloadFromStart = () => (page === 1 ? fetchContacts() : setPage(1));

  // Returns true once the contact is gone. Demo mode never calls the backend.
  const removeContact = async (target) => {
    if (demoMode) {
      toast.info("Demo mode — contacts can't be deleted.");
      return false;
    }
    try {
      await deleteContactApi(target.id);
      toast.success("Contact deleted");
      setContacts((list) => list.filter((c) => c.id !== target.id));
      setTotal((n) => Math.max(0, n - 1));
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteContactApi(deleteTarget.id);
      toast.success("Contact deleted");
      setDeleteTarget(null);
      if (contacts.length === 1 && page > 1) setPage(page - 1);
      else fetchContacts();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleImport = async (file) => {
    if (!file) return;
    if (demoMode) {
      toast.info("Demo mode — importing contacts is simulated.");
      return;
    }
    const data = await parse({ file });
    if (!data) return;
    if (!data.recipients.length) {
      toast.warning("No valid rows found in the sheet.");
      return;
    }
    setImporting(true);
    try {
      const result = await bulkUpsertContactsApi(data.recipients.map(toContact));
      const { upserted = 0, modified = 0, errors = [] } = result.data || {};
      toast[errors.length ? "warning" : "success"](
        `${upserted} added, ${modified} updated${errors.length ? `, ${errors.length} failed` : ""}`,
      );
      setImportSummary({
        imported: data.recipients.length,
        rowErrors: [
          ...(data.rowErrors || []).filter((e) => !e.missing),
          ...errors.map((e) => ({ row: e.index + 2, email: e.email, error: e.error })),
        ],
      });
      fetchContacts();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setImporting(false);
    }
  };

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const firstLoad = isLoading && !loadingMore;
  const remaining = total - contacts.length;

  const renderPhoneList = () => {
    if (firstLoad) return <ul aria-label="Loading contacts"><PhoneSkeletonRows /></ul>;
    if (error)
      return (
        <EmptyState
          icon={FiUsers}
          title="Couldn't load contacts"
          description={error}
          action={<Button onClick={fetchContacts}>Try again</Button>}
        />
      );
    if (!contacts.length && query)
      return (
        <EmptyState
          icon={FiSearch}
          title={<span className="[overflow-wrap:anywhere]">{`No contacts match “${query}”`}</span>}
          description="Try a different email, name or company."
          action={<Button onClick={() => setSearch("")}>Clear search</Button>}
        />
      );
    if (!contacts.length)
      return (
        <EmptyState
          icon={FiUsers}
          title="No contacts yet"
          description="Contacts are saved when you send personalized emails. Tap New to add one."
        />
      );
    return (
      <ul>
        {contacts.map((c) => (
          <PhoneRow key={c.id} contact={c} onOpen={(row) => setEditing({ contact: row, view: true })} />
        ))}
      </ul>
    );
  };

  const renderBody = () => {
    if (isLoading) return <ShimmerRows />;

    if (error)
      return (
        <FullRow>
          <EmptyState
            icon={FiUsers}
            title="Couldn't load contacts"
            description={error}
            action={<Button onClick={fetchContacts}>Try again</Button>}
          />
        </FullRow>
      );

    if (!contacts.length && query)
      return (
        <FullRow>
          <EmptyState
            icon={FiSearch}
            title={`No contacts match “${query}”`}
            description="Try a different email, name or company."
            action={<Button onClick={() => setSearch("")}>Clear search</Button>}
          />
        </FullRow>
      );

    if (!contacts.length)
      return (
        <FullRow>
          <EmptyState
            icon={FiUsers}
            title="No contacts yet"
            description="Contacts are saved when you send personalized emails. You can also add or import them here."
          />
        </FullRow>
      );

    return contacts.map((c) => {
      const custom = Object.entries(c.variables || {});
      const hidden = custom.slice(MAX_CHIPS);
      const name = [c.firstName, c.lastName].filter(Boolean).join(" ");
      const contacted = shortDate(c.lastContactedAt);
      return (
        <tr key={c.id} className="border-b border-line transition-colors last:border-b-0 hover:bg-paper">
          <td className="px-4 py-3">
            <div className="flex items-center gap-2.5">
              <Avatar name={name || c.email} size="sm" />
              <span className="truncate font-mono text-[12.5px] text-ink" title={c.email}>
                {c.email}
              </span>
            </div>
          </td>
          <td className={`px-4 py-3 text-ink-2 ${NAME}`}>
            {name ? (
              <p dir="auto" className="line-clamp-2 break-words" title={name}>{name}</p>
            ) : (
              <span className="text-ink-3">—</span>
            )}
          </td>
          <td className={`px-4 py-3 text-ink-2 ${COMPANY}`}>
            {c.company ? (
              <p dir="auto" className="line-clamp-2 break-words" title={c.company}>{c.company}</p>
            ) : (
              <span className="text-ink-3">—</span>
            )}
          </td>
          <td className={`px-4 py-3 ${VARIABLES}`}>
            <div className="flex flex-wrap gap-1">
              {custom.length === 0 && <span className="text-ink-3">—</span>}
              {custom.slice(0, MAX_CHIPS).map(([key, value]) => (
                <span
                  key={key}
                  title={`${key}: ${value}`}
                  className="max-w-full truncate rounded border border-line bg-paper px-1.5 font-mono text-[11px] leading-5 text-ink-2"
                >
                  <span className="text-ink-3">{key}</span> {value}
                </span>
              ))}
              {hidden.length > 0 && (
                <span
                  title={hidden.map(([key, value]) => `${key}: ${value}`).join("\n")}
                  className="rounded border border-line px-1.5 font-mono text-[11px] leading-5 text-ink-3"
                >
                  +{hidden.length}
                </span>
              )}
            </div>
          </td>
          <td className={`whitespace-nowrap px-4 py-3 font-mono text-[11.5px] text-ink-3 ${CONTACTED}`}>
            {contacted || "Never"}
          </td>
          <td className="px-4 py-3">
            <div className="flex items-center justify-end gap-0.5">
              <Button
                size="icon"
                variant="ghost"
                icon={FiEdit3}
                onClick={() => setEditing({ contact: c })}
                aria-label={`Edit ${c.email}`}
              />
              <Button
                size="icon"
                variant="ghost"
                icon={FiTrash2}
                onClick={() => setDeleteTarget(c)}
                aria-label={`Delete ${c.email}`}
                className="hover:text-bad!"
              />
            </div>
          </td>
        </tr>
      );
    });
  };

  const openNew = () =>
    demoMode ? toast.info("Demo mode — contacts can't be created.") : setEditing({ contact: null });

  return (
    <div className="flex flex-col gap-4 pb-5 md:h-full md:overflow-hidden md:pb-0">
      {/* Phones: a native contacts list. Count, ••• (Import CSV) and New on
          one line, a sticky search, then one card of rows. */}
      <div className="flex flex-col md:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[13px] text-ink-3" aria-live="polite">
            {parsing || importing ? (
              "Importing…"
            ) : firstLoad ? (
              <Skeleton className="inline-block h-3 w-20 align-middle" />
            ) : (
              <>
                <span className="font-medium tabular-nums text-ink-2">{formatCount(total)}</span>{" "}
                {total === 1 ? "contact" : "contacts"}
              </>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Menu
              label="More contact actions"
              disabled={parsing || importing}
              items={[{ label: "Import CSV", icon: FiUpload, onSelect: () => fileRef.current?.click() }]}
              triggerClassName="relative before:absolute before:-inset-[5px] before:content-['']"
            />
            <button
              type="button"
              onClick={openNew}
              aria-label="New contact"
              className="-mr-1 flex h-11 items-center gap-1.5 rounded-md px-2.5 text-[14px] font-medium text-ink active:bg-paper-2"
            >
              <FiPlus size={17} aria-hidden="true" /> New
            </button>
          </div>
        </div>

        {importSummary && (
          <div className="mt-3">
            <SheetSummary summary={importSummary} />
          </div>
        )}

        <div className="sticky -top-5 z-10 -mx-4 mt-2 border-b border-line bg-paper px-4 pb-3 pt-2">
          <div className="relative">
            <FiSearch
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"
            />
            <Input
              ref={phoneSearchRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              placeholder="Search contacts"
              aria-label="Search contacts"
              enterKeyHint="search"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="h-11! pl-9 pr-11 [&::-webkit-search-cancel-button]:appearance-none"
            />
            {/* The browser's own clear button is a small blue ×; this one
                matches the app and is a 44px target. */}
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                  phoneSearchRef.current?.focus();
                }}
                className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-ink-3 active:text-ink"
              >
                <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-ink-3/20">
                  <FiX size={12} strokeWidth={2.5} aria-hidden="true" />
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">{renderPhoneList()}</div>

        {!firstLoad && !error && remaining > 0 && (
          <button
            type="button"
            onClick={showMore}
            disabled={isLoading}
            className="mt-3 flex h-11 items-center justify-center rounded-xl border border-line bg-surface text-[14px] font-medium text-ink-2 active:bg-paper-2 disabled:text-ink-3"
          >
            {loadingMore ? "Loading…" : `Show ${formatCount(Math.min(remaining, PAGE_SIZE))} more`}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 max-md:hidden">
        <div className="relative w-full sm:w-72">
          <FiSearch
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search email, name or company"
            aria-label="Search contacts"
            enterKeyHint="search"
            className="pl-8"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            icon={FiUpload}
            loading={parsing || importing}
            onClick={() => fileRef.current?.click()}
          >
            Import CSV
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={(e) => {
              handleImport(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <Button
            variant="primary"
            icon={FiPlus}
            onClick={openNew}
          >
            New contact
          </Button>
        </div>
      </div>

      {importSummary && (
        <div className="max-md:hidden">
          <SheetSummary summary={importSummary} />
        </div>
      )}

      <Panel
        title="All contacts"
        meta={formatCount(total)}
        action={
          <span className="hidden truncate text-[12px] text-ink-3 md:inline">
            Saved values fill in {"{{placeholders}}"} when you email them.
          </span>
        }
        className="flex-1 max-md:hidden"
        bodyClassName="flex flex-col"
      >
        <div className="@container flex-1 overflow-y-auto">
          <table className="w-full table-fixed border-collapse text-[13px]">
            <thead className="sticky top-0 z-[1] bg-surface">
              <tr className="border-b border-line">
                {COLUMNS.map(([h, className]) => (
                  <th key={h} className={`label-caps px-4 py-2.5 text-left font-medium ${className}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>{renderBody()}</tbody>
          </table>
        </div>

        {pageCount > 1 && (
          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line px-4 py-2.5">
            <Button
              size="icon"
              icon={FiChevronLeft}
              onClick={() => setPage(page - 1)}
              disabled={page <= 1 || isLoading}
              aria-label="Previous page"
            />
            <span className="font-mono text-[12px] text-ink-2">
              {formatCount(page)} / {formatCount(pageCount)}
            </span>
            <Button
              size="icon"
              icon={FiChevronRight}
              onClick={() => setPage(page + 1)}
              disabled={page >= pageCount || isLoading}
              aria-label="Next page"
            />
          </div>
        )}
      </Panel>

      {editing && (
        <ContactModal
          contact={editing.contact}
          openInView={!!editing.view}
          onClose={() => setEditing(null)}
          onSaved={(_, saved) => {
            if (!isPhone) {
              setEditing(null);
              fetchContacts();
            } else if (editing.contact) {
              // Phones keep their place: update the row where it is.
              setContacts((list) => list.map((c) => (c.id === saved.id ? saved : c)));
              if (!editing.view) setEditing(null);
            } else {
              setEditing(null);
              reloadFromStart();
            }
          }}
          onDelete={async (target) => {
            if (await removeContact(target)) setEditing(null);
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete contact?"
          message={`${deleteTarget.email} and their saved values will be removed. Emails you already sent are not affected.`}
          confirmLabel="Delete"
          danger
          loading={deleting}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}

      {import.meta.env.DEV && <ContactDataToggle />}
    </div>
  );
};

export default Contacts;
