import { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiEdit3,
  FiPlus,
  FiRefreshCw,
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

const PAGE_SIZE = 20;
const COLUMNS = ["Email", "Name", "Company", "Custom variables", "Last contacted", ""];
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
    <tr key={i} className="border-b border-slate-50 animate-pulse">
      {COLUMNS.map((_, j) => (
        <td key={j} className="px-[18px] py-[16px]">
          <div className="h-[12px] bg-slate-100 rounded w-3/4" />
        </td>
      ))}
    </tr>
  ));

const Contacts = () => {
  const { demoMode } = useContext(userContext);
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
    if (demoMode) return;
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
  }, [demoMode, query, page]);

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
        <tr>
          <td colSpan={COLUMNS.length} className="py-[50px] text-center">
            <p className="text-[13px] text-red-500 mb-[10px]">{error}</p>
            <button
              onClick={fetchContacts}
              className="text-[12.5px] font-semibold text-indigo-500 hover:text-indigo-600 cursor-pointer"
            >
              Try again
            </button>
          </td>
        </tr>
      );

    if (!contacts.length)
      return (
        <tr>
          <td colSpan={COLUMNS.length} className="py-[50px] text-center">
            <div className="flex flex-col items-center gap-[8px]">
              <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-400 flex items-center justify-center">
                <FiUsers size={18} />
              </div>
              <p className="text-[13.5px] font-semibold text-slate-700">
                {query ? `No contacts match “${query}”` : "No contacts yet"}
              </p>
              <p className="text-[12px] text-slate-400">
                {query
                  ? "Try a different search."
                  : "Contacts are saved when you send personalized emails, or you can add and import them here."}
              </p>
              {query && (
                <button
                  onClick={() => setSearch("")}
                  className="text-[12.5px] font-semibold text-indigo-500 cursor-pointer"
                >
                  Clear search
                </button>
              )}
            </div>
          </td>
        </tr>
      );

    return contacts.map((c) => {
      const custom = Object.entries(c.variables || {});
      const name = [c.firstName, c.lastName].filter(Boolean).join(" ");
      return (
        <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition">
          <td className="px-[18px] py-[12px] text-[13px] font-semibold text-slate-800">{c.email}</td>
          <td className="px-[18px] py-[12px] text-[13px] text-slate-600">{name || "—"}</td>
          <td className="px-[18px] py-[12px] text-[13px] text-slate-600">{c.company || "—"}</td>
          <td className="px-[18px] py-[12px] max-w-[260px]">
            <div className="flex flex-wrap gap-[4px]">
              {custom.length === 0 && <span className="text-[12px] text-slate-300">—</span>}
              {custom.map(([key, value]) => (
                <span
                  key={key}
                  title={`${key}: ${value}`}
                  className="text-[11px] bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-[6px] px-[6px] py-[1px] truncate max-w-[200px]"
                >
                  {key}: {value}
                </span>
              ))}
            </div>
          </td>
          <td className="px-[18px] py-[12px] text-[12.5px] text-slate-500 whitespace-nowrap">
            {c.lastContactedAt ? new Date(c.lastContactedAt).toLocaleDateString() : "Never"}
          </td>
          <td className="px-[18px] py-[12px]">
            <div className="flex items-center justify-end gap-[4px]">
              <button
                onClick={() => setEditing(c)}
                aria-label={`Edit ${c.email}`}
                className="p-[7px] rounded-md text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 cursor-pointer"
              >
                <FiEdit3 size={14} />
              </button>
              <button
                onClick={() => setDeleteTarget(c)}
                aria-label={`Delete ${c.email}`}
                className="p-[7px] rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          </td>
        </tr>
      );
    });
  };

  return (
    <div className="flex flex-col gap-[14px] h-full overflow-hidden">
      <div className="flex items-center justify-between gap-[12px] flex-wrap">
        <div>
          <h1 className="text-[18px] font-bold text-slate-900">Contacts</h1>
          <p className="text-[12.5px] text-slate-400">
            Saved values fill in {"{{placeholders}}"} automatically when you email these people.
          </p>
        </div>
        <div className="flex items-center gap-[8px]">
          <button
            onClick={() => fileRef.current?.click()}
            disabled={parsing || importing}
            className="flex items-center gap-[6px] px-[12px] py-[7px] rounded-[9px] text-[12.5px] font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
          >
            {parsing || importing ? (
              <FiRefreshCw size={13} className="animate-spin" />
            ) : (
              <FiUpload size={13} />
            )}
            Import CSV
          </button>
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
          <button
            onClick={() => (demoMode ? toast.info("Demo mode — contacts can't be created.") : setEditing("new"))}
            className="flex items-center gap-[6px] px-[12px] py-[7px] rounded-[9px] text-[12.5px] font-semibold bg-indigo-500 text-white hover:bg-indigo-600 cursor-pointer"
          >
            <FiPlus size={13} /> New Contact
          </button>
        </div>
      </div>

      {importSummary && <SheetSummary summary={importSummary} />}

      <div className="bg-white rounded-[14px] border border-slate-100 overflow-hidden flex flex-col flex-1 min-h-0 shadow-sm">
        <div className="px-[18px] py-[12px] border-b border-slate-100 flex items-center justify-between gap-[12px]">
          <div className="flex items-center gap-[8px] border border-slate-200 rounded-[9px] px-[10px] py-[6px] w-[280px]">
            <FiSearch size={13} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search email, name or company"
              className="flex-1 outline-none text-[12.5px] text-slate-700 bg-transparent"
            />
          </div>
          <span className="text-[12px] text-slate-400">
            {total} contact{total === 1 ? "" : "s"}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-[#fafafa]">
              <tr className="border-b border-slate-100">
                {COLUMNS.map((h) => (
                  <th
                    key={h}
                    className="text-left px-[18px] py-[10px] text-[10.5px] font-bold text-slate-400 uppercase tracking-[0.05em]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>{renderBody()}</tbody>
          </table>
        </div>

        {pageCount > 1 && (
          <div className="flex items-center justify-end gap-[8px] px-[18px] py-[10px] border-t border-slate-100 text-[12px] text-slate-500">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page <= 1 || isLoading}
              aria-label="Previous page"
              className="p-[5px] rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer disabled:opacity-40"
            >
              <FiChevronLeft size={13} />
            </button>
            Page {page} of {pageCount}
            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= pageCount || isLoading}
              aria-label="Next page"
              className="p-[5px] rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer disabled:opacity-40"
            >
              <FiChevronRight size={13} />
            </button>
          </div>
        )}
      </div>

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
