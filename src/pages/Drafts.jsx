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

const COLUMNS = ["Title", "Subject", "Preview", "Files", ""];

const SkeletonRow = () => (
  <tr className="border-b border-line">
    <td className="px-4 py-3.5"><Skeleton className="h-5 w-20" /></td>
    <td className="px-4 py-3.5"><Skeleton className="h-3 w-40" /></td>
    <td className="px-4 py-3.5"><Skeleton className="h-3 w-56" /></td>
    <td className="px-4 py-3.5"><Skeleton className="h-3 w-8" /></td>
    <td className="px-4 py-3.5"><Skeleton className="ml-auto h-7 w-7" /></td>
  </tr>
);

const Drafts = () => {
  const [drafts, setDrafts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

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

  const handleDelete = async (e, id) => {
    e.stopPropagation();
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

  useEffect(() => {
    if (accounts?.length) fetchDrafts();
  }, [accounts, fetchDrafts]);

  const openCreate = () => {
    reset();
    setModal(true);
  };

  return (
    <div className="flex h-full flex-col">
      <Panel
        title="Templates"
        meta={!isLoading && drafts.length ? drafts.length : null}
        action={
          <Button variant="primary" size="sm" icon={FiPlus} onClick={openCreate}>
            New draft
          </Button>
        }
        className="flex-1"
        bodyClassName="overflow-y-auto"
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
          <table className="w-full border-collapse text-[13px]">
            <thead className="sticky top-0 z-[1] bg-surface">
              <tr className="border-b border-line">
                {COLUMNS.map((h) => (
                  <th key={h} className="label-caps px-4 py-2.5 text-left font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

              {!isLoading &&
                drafts.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => openRow(row)}
                    className="cursor-pointer border-b border-line transition-colors last:border-b-0 hover:bg-paper"
                  >
                    <td className="px-4 py-3">
                      <Badge>{row.title || "General"}</Badge>
                    </td>
                    <td className="max-w-[260px] px-4 py-3">
                      <p className="truncate font-medium text-ink">{row.subject}</p>
                    </td>
                    <td className="max-w-[320px] px-4 py-3">
                      <p className="truncate text-ink-3">{row.body_preview}</p>
                    </td>
                    <td className="px-4 py-3">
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
                        aria-label={`Delete ${row.title || row.subject}`}
                        className="hover:text-bad!"
                      />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </Panel>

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
