import { FiFileText } from "react-icons/fi";
import { useCallback, useContext, useEffect, useState } from "react";
import { getDraftsApi } from "../../../utils/api.utils.js";
import { userContext } from "../../../context/userContext.js";
import { DROPDOWN_DEMO_DRAFTS } from "../../../data/demoData.js";
import { useDevDataState } from "../../../dev/useDevDataState.js";
import { composeFixtures } from "../../../dev/composeFixtures.js";

const DraftPicker = ({ setSubject, setShowDraftPicker, addFiles, setDraftId, editor }) => {
  const [drafts, setDrafts] = useState([]);
  const { accounts, demoMode } = useContext(userContext);
  const devData = useDevDataState();

  const fetchDrafts = useCallback(async () => {
    try {
      if (import.meta.env.DEV && devData) {
        setDrafts(composeFixtures()[devData].drafts);
        return;
      }
      if (demoMode) {
        setDrafts(DROPDOWN_DEMO_DRAFTS);
        return;
      }
      const res = await getDraftsApi({
        userId: accounts[0].id,
        gmailAccountId: accounts[0].gmailAccountId,
      });

      setDrafts(
        res.data.map((d) => ({
          id: d.id,
          title: d.title,
          subject: d.subject,
          body: d.textBody,
          attachments: d.attachments || [],
          htmlBody: d.htmlBody,
        })),
      );
    } catch (err) {
      console.error("Fetch drafts error:", err);
    }
  }, [accounts, demoMode, devData]);

  useEffect(() => {
    const init = async () => {
      if (accounts?.length) await fetchDrafts();
    };
    init();
  }, [accounts, fetchDrafts]);

  const pick = (d) => {
    setSubject(d.subject);
    if (editor && d.htmlBody) editor.commands.setContent(d.htmlBody);
    setShowDraftPicker(false);
    addFiles(d.attachments);
    setDraftId(d.id);
  };

  return (
    <div className="animate-rise border-b border-line bg-paper px-5 py-4">
      <p className="label-caps mb-2.5">Choose a saved draft</p>

      {drafts.length === 0 ? (
        <p className="text-[13px] text-ink-3">No saved drafts yet.</p>
      ) : (
        <div className="flex flex-col gap-1.5 md:max-h-64 md:overflow-y-auto">
          {drafts.map((d, i) => (
            <button
              key={d.id || i}
              type="button"
              onClick={() => pick(d)}
              className="flex items-start gap-3 rounded-md border border-line bg-surface px-3 py-2.5 text-left transition-colors hover:border-ink"
            >
              <FiFileText size={14} className="mt-0.5 shrink-0 text-ink-3" />
              <div className="min-w-0">
                {/* Phones wrap the title to 2 lines (no hover title on touch); desktop keeps one. */}
                <p
                  className="line-clamp-2 text-[13px] font-medium text-ink [overflow-wrap:anywhere] md:block md:truncate md:[overflow-wrap:normal]"
                  title={d.title || d.subject}
                >
                  {d.title || d.subject || <span className="font-normal text-ink-3">Untitled draft</span>}
                </p>
                <p className="truncate text-[12px] text-ink-3">
                  {(d.body || "").replace(/\s+/g, " ")}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default DraftPicker;
