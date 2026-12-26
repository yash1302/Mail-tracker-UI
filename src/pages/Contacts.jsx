import { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiEdit3,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUpload,
  FiUsers,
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
import { useFixture } from "../hooks/useFixture.js";
import { formatCount, shortDate } from "../utils/recipient.js";

const PAGE_SIZE = 20;
const NO_CONTACTS = [];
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

const Contacts = () => {
  const { demoMode } = useContext(userContext);
  const demoContacts = useFixture("contacts", NO_CONTACTS);
  const [contacts, setContacts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importSummary, setImportSummary] = useState(null);
  const fileRef = useRef(null);
  const { parsing, parse } = useSheetParser();

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchContacts = useCallback(async () => {
    if (demoMode) {
      // Stands in for the API: search and page the way the server does.
      const q = query.toLowerCase();
      const matches = demoContacts.filter((c) =>
        [c.email, c.firstName, c.lastName, c.company].some((v) => v?.toLowerCase().includes(q)),
      );
      setContacts(matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
      setTotal(matches.length);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await getContactsApi({ search: query, page, limit: PAGE_SIZE });
      setContacts(result.data?.items || []);
      setTotal(result.data?.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [demoMode, demoContacts, query, page]);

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
                onClick={() => setEditing(c)}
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

  return (
    <div className="flex h-full flex-col gap-4 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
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
            onClick={() => (demoMode ? toast.info("Demo mode — contacts can't be created.") : setEditing("new"))}
          >
            New contact
          </Button>
        </div>
      </div>

      {importSummary && <SheetSummary summary={importSummary} />}

      <Panel
        title="All contacts"
        meta={formatCount(total)}
        action={
          <span className="hidden truncate text-[12px] text-ink-3 md:inline">
            Saved values fill in {"{{placeholders}}"} when you email them.
          </span>
        }
        className="flex-1"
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
          contact={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            fetchContacts();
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
    </div>
  );
};

export default Contacts;
