import { useCallback, useContext, useEffect, useState } from "react";
import { FiFileText, FiPaperclip, FiPlus, FiTrash2 } from "react-icons/fi";
import DraftModal from "../components/drafts/DraftModal.jsx";
import {
  createDraftApi,
  getDraftsApi,
  updateDraftApi,
  deleteDraftApi,
} from "../utils/api.utils.js";
import { userContext } from "../context/userContext.js";
import { toast } from "react-toastify";
import { DEMO_DRAFTS } from "../data/demoData.js";
import Panel from "../components/common/Panel.jsx";
import Button from "../components/common/Button.jsx";
import Badge from "../components/common/Badge.jsx";
import Skeleton from "../components/common/Skeleton.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import ConfirmDialog from "../components/common/ConfirmDialog.jsx";
import useBackClose from "../hooks/useBackClose.js";
import ShowMore, { PAGE_SIZE } from "../components/common/ShowMore.jsx";
import { formatCount } from "../utils/recipient.js";
import { useDevDrafts } from "../dev/draftFixtures.js";
import DraftDataToggle from "../dev/DraftDataToggle.jsx";

// Fixed layout: widths come from the header so a long title or subject
// truncates instead of pushing Delete off the row.
const PREVIEW = "hidden @min-[720px]:table-cell";
const FILES = "hidden @min-[560px]:table-cell";
const COLUMNS = [
  ["Title", "w-[200px]"],
  ["Subject", ""],
  ["Preview", PREVIEW],
  ["Files", `w-[80px] ${FILES}`],
  ["", "w-[72px]"],
];

const SkeletonRow = () => (
  <tr className="border-b border-line">
    <td className="px-4 py-3.5"><Skeleton className="h-5 w-20" /></td>
    <td className="px-4 py-3.5"><Skeleton className="h-3 w-40 max-w-full" /></td>
    <td className={`px-4 py-3.5 ${PREVIEW}`}><Skeleton className="h-3 w-56 max-w-full" /></td>
    <td className={`px-4 py-3.5 ${FILES}`}><Skeleton className="h-3 w-8" /></td>
    <td className="px-4 py-3.5"><Skeleton className="ml-auto h-7 w-7" /></td>
  </tr>
);

// Phones: stacked rows instead of the table (title chip, subject below in up to
// 2 lines, delete at the right end). The whole row opens the draft.
const PhoneSkeletonRow = () => (
  <li className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-3 w-48 max-w-full" />
    </div>
    <Skeleton className="h-7 w-7" />
  </li>
);

const PhoneRow = ({ row, onOpen, onDelete, deleting }) => {
  const files = row.attachments?.length || 0;
  return (
    // The whole row lights up while the row (not Delete) is pressed, as native
    // list rows do.
    <li className="flex items-center gap-1 border-b border-line transition-colors duration-100 last:border-b-0 has-[>button:first-child:active]:bg-paper">
      <button
        type="button"
        onClick={() => onOpen(row)}
        className="flex min-w-0 flex-1 flex-col items-start gap-1.5 py-3 pl-4 text-left"
      >
        <span className="flex max-w-full items-center gap-2">
          <Badge className="min-w-0 max-w-full">
            <span dir="auto" className="truncate">{row.title || "General"}</span>
          </Badge>
          {files > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11.5px] text-ink-3">
              <FiPaperclip size={12} aria-hidden="true" />
              <span className="sr-only">Attachments:</span>
              {files}
            </span>
          )}
        </span>
        <span
          dir="auto"
          className="line-clamp-2 text-[14px] font-medium text-ink [overflow-wrap:anywhere]"
        >
          {row.subject || <span className="font-normal text-ink-3">(no subject)</span>}
        </span>
      </button>
      <Button
        size="icon"
        variant="ghost"
        icon={FiTrash2}
        loading={deleting}
        onClick={() => onDelete(row)}
        aria-label={`Delete ${row.title || row.subject || "draft"}`}
        className="mr-2 h-11 w-11"
      />
    </li>
  );
};

const Drafts = () => {
  const [realDrafts, setDrafts] = useState([]);
  // Dev-only: ?drafts=worst|empty|one|huge swaps the list (/break-ui).
  const drafts = useDevDrafts(realDrafts);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  // Phones ask before deleting: the trash icon sits where a thumb scrolls the list.
  const [confirmRow, setConfirmRow] = useState(null);
  useBackClose(confirmRow ? 1 : 0, () => setConfirmRow(null));

  const [modal, setModal] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [editIdx, setEditIdx] = useState(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [title, setTitle] = useState("");

  const { accounts, demoMode } = useContext(userContext);

  const reset = () => {
    setTitle("");
    setSubject("");
    setBody("");
    setAttachments([]);
    setEditIdx(null);
    setModalMode("create");
  };

  const close = () => {
    setModal(false);
    reset();
  };

  const openRow = (row) => {
    setTitle(row.title || "");
    setSubject(row.subject || "");
    setBody(row.body || "");
    setAttachments(row.attachments || []);
    setEditIdx(row.id);
    setModalMode("view");
    setModal(true);
  };

  const fetchDrafts = useCallback(async () => {
    if (demoMode) {
      setDrafts(DEMO_DRAFTS);
      setIsLoading(false);
      return;
    }
    if (!accounts?.length) return;
    setIsLoading(true);
    try {
      const res = await getDraftsApi({
        userId: accounts[0].id,
        gmailAccountId: accounts[0].gmailAccountId,
      });
      const formatted = res.data.map((d) => ({
        id: d.id,
        title: d.title,
        subject: d.subject,
        body: d.htmlBody,
        body_preview: d.bodyPreview,
        attachments: d.attachments || [],
      }));

      setDrafts(formatted);
    } catch (err) {
      console.error("Fetch drafts error:", err);
      toast.error("Failed to fetch drafts.");
    } finally {
      setIsLoading(false);
    }
  }, [accounts, demoMode]);

  const save = async () => {
    if (!subject.trim() && !body.trim()) return;

    if (demoMode) {
      toast.info("Demo mode — drafts cannot be saved.");

      close();
      return;
    }

    setIsSaving(true);

    try {
      const formData = new FormData();

      formData.append("title", title);
      formData.append("subject", subject);
      formData.append("body", body);
      formData.append("gmailAccountId", accounts[0].gmailAccountId);
      formData.append("userId", accounts[0].id);

      const existing = attachments.filter((a) => !(a instanceof File));

      const newFiles = attachments.filter((a) => a instanceof File);

      if (modalMode === "edit") {
        formData.append(
          "existingAttachments",
          JSON.stringify(
            existing.map((a) => ({
              _id: a._id,
            })),
          ),
        );
      }

      newFiles.forEach((file) => {
        formData.append("files", file);
      });

      if (modalMode === "edit") {
        await updateDraftApi(editIdx, formData);
      } else {
        await createDraftApi(formData);
      }

      await fetchDrafts();

      close();
    } catch (err) {
      console.error("Draft save error:", err);
      toast.error("Failed to save draft.");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteDraft = async (id) => {
    if (demoMode) {
      toast.info("Demo mode — drafts cannot be deleted.");
      return;
    }
    setDeletingId(id);
    try {
      await deleteDraftApi(id);
      toast.success("Draft deleted.");
      await fetchDrafts();
    } catch (err) {
      console.error("Delete draft error:", err);
      toast.error("Failed to delete draft.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDelete = (e, id) => {
    e.stopPropagation();
    deleteDraft(id);
  };

  const confirmDelete = async () => {
    await deleteDraft(confirmRow.id);
    setConfirmRow(null);
  };

  useEffect(() => {
    if (accounts?.length) fetchDrafts();
  }, [accounts, fetchDrafts]);

  const openCreate = () => {
    reset();
    setModal(true);
  };

  return (
    <div className="flex flex-col pb-5 md:h-full md:pb-0">
      <Panel
        title="Templates"
        meta={!isLoading && drafts.length ? formatCount(drafts.length) : null}
        action={
          <Button
            variant="primary"
            size="sm"
            icon={FiPlus}
            onClick={openCreate}
            className="max-md:h-9 max-md:px-3"
          >
            New draft
          </Button>
        }
        className="flex-1"
        bodyClassName="md:overflow-y-auto"
      >
        {!isLoading && drafts.length === 0 ? (
          <EmptyState
            icon={FiFileText}
            title="No drafts yet"
            description="Save your best application email once and reuse it for every batch."
            action={
              <Button variant="primary" icon={FiPlus} onClick={openCreate}>
                New draft
              </Button>
            }
          />
        ) : (
          <>
            <ul className="md:hidden">
              {isLoading && Array.from({ length: 5 }).map((_, i) => <PhoneSkeletonRow key={i} />)}
              {!isLoading &&
                drafts.slice(0, limit).map((row) => (
                  <PhoneRow
                    key={row.id}
                    row={row}
                    onOpen={openRow}
                    onDelete={setConfirmRow}
                    deleting={deletingId === row.id}
                  />
                ))}
            </ul>
            <div className="@container max-md:contents">
              <table className="w-full table-fixed border-collapse text-[13px] max-md:hidden">
                <thead className="sticky top-0 z-[1] bg-surface">
                  <tr className="border-b border-line">
                    {COLUMNS.map(([h, className]) => (
                      <th key={h} className={`label-caps px-4 py-2.5 text-left font-medium ${className}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {isLoading &&
                    Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

                  {!isLoading &&
                    drafts.slice(0, limit).map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => openRow(row)}
                        className="cursor-pointer border-b border-line transition-colors last:border-b-0 hover:bg-paper"
                      >
                        <td className="px-4 py-3">
                          <Badge className="max-w-full">
                            <span dir="auto" className="truncate" title={row.title || "General"}>
                              {row.title || "General"}
                            </span>
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <p dir="auto" className="truncate font-medium text-ink" title={row.subject}>
                            {row.subject || <span className="font-normal text-ink-3">(no subject)</span>}
                          </p>
                        </td>
                        <td className={`px-4 py-3 ${PREVIEW}`}>
                          <p dir="auto" className="truncate text-ink-3" title={row.body_preview}>
                            {row.body_preview}
                          </p>
                        </td>
                        <td className={`px-4 py-3 ${FILES}`}>
                          {row.attachments?.length > 0 ? (
                            <span className="inline-flex items-center gap-1 font-mono text-[11.5px] text-ink-2">
                              <FiPaperclip size={12} className="text-ink-3" />
                              {row.attachments.length}
                            </span>
                          ) : (
                            <span className="text-ink-3">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="icon"
                            variant="ghost"
                            icon={FiTrash2}
                            loading={deletingId === row.id}
                            onClick={(e) => handleDelete(e, row.id)}
                            aria-label={`Delete ${row.title || row.subject || "draft"}`}
                            className="hover:text-bad!"
                          />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {!isLoading && (
                <ShowMore
                  shown={limit}
                  total={drafts.length}
                  onMore={() => setLimit((n) => n + PAGE_SIZE)}
                />
              )}
            </div>
          </>
        )}
      </Panel>

      {confirmRow && (
        <ConfirmDialog
          title="Delete draft?"
          message={`"${confirmRow.title || confirmRow.subject || "This draft"}" and its attachments will be removed.`}
          confirmLabel="Delete"
          danger
          loading={deletingId === confirmRow.id}
          onConfirm={confirmDelete}
          onClose={() => setConfirmRow(null)}
        />
      )}

      {import.meta.env.DEV && <DraftDataToggle />}

      {modal && (
        <DraftModal
          modalMode={modalMode}
          title={title}
          subject={subject}
          body={body}
          attachments={attachments}
          setTitle={setTitle}
          setSubject={setSubject}
          setBody={setBody}
          setAttachments={setAttachments}
          close={close}
          save={save}
          setModalMode={setModalMode}
          isSaving={isSaving}
        />
      )}
    </div>
  );
};

export default Drafts;
