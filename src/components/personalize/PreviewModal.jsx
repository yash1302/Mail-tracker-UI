import { useEffect, useRef, useState } from "react";
import { FiAlertCircle, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import Modal, { ModalHeader } from "../common/Modal.jsx";
import Button from "../common/Button.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmailText from "../common/EmailText.jsx";
import useBackClose from "../../hooks/useBackClose.js";
import { previewPersonalizationApi } from "../../utils/api.utils.js";
import { sanitizeHtml } from "../../utils/sanitizeHtml.js";
import { useDevDataState } from "../../dev/useDevDataState.js";
import { devPreviewPage } from "../../dev/previewFixtures.js";

const PAGE_SIZE = 20;

const PreviewModal = ({ payload, total, onClose }) => {
  const [index, setIndex] = useState(0);
  const bodyRef = useRef(null);
  const [pages, setPages] = useState({});
  const [error, setError] = useState(null);
  // Dev-only: with a ?data= fixture the preview is rendered locally (demo mode blocks the API).
  const devData = useDevDataState();

  const pageOffset = Math.floor(index / PAGE_SIZE) * PAGE_SIZE;
  const page = pages[pageOffset];
  const item = page?.items?.[index - pageOffset];

  useEffect(() => {
    if (pages[pageOffset]) return;
    const load = async () => {
      setError(null);
      try {
        // import.meta.env.DEV first, so the production build drops the dev renderer.
        const result =
          import.meta.env.DEV && devData
            ? await devPreviewPage(payload, pageOffset, PAGE_SIZE)
            : await previewPersonalizationApi({
                ...payload,
                offset: pageOffset,
                limit: PAGE_SIZE,
              });
        setPages((prev) => ({ ...prev, [pageOffset]: result.data }));
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [pageOffset, pages, payload, devData]);

  // Each recipient's copy starts at its top, like the next message in a mail app.
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [index]);

  const count = page?.total ?? total;
  const email = item?.email || payload.to[index] || "";

  // Phones: the preview fills the screen and the phone's Back closes it.
  useBackClose(1, onClose);

  const renderBody = () => {
    if (error)
      return (
        <p className="flex items-center gap-1.5 text-[13px] text-bad">
          <FiAlertCircle size={13} /> {error}
        </p>
      );
    if (!item)
      return (
        <div className="flex flex-col gap-2.5">
          <Skeleton className="h-3.5 w-2/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      );
    return (
      <>
        {item.missing?.length > 0 && (
          <p className="mb-4 flex items-center gap-1.5 rounded-md border border-bad/25 bg-bad-tint px-3 py-2 text-[12.5px] text-bad">
            <FiAlertCircle size={13} />
            Missing:{" "}
            <span className="font-mono text-[12px]">
              {item.missing.map((k) => `{{${k}}}`).join(", ")}
            </span>
          </p>
        )}
        <p className="label-caps mb-1">Subject</p>
        <p className="mb-4 text-[14px] font-semibold text-ink max-md:[overflow-wrap:anywhere]">
          {item.subject || <span className="font-normal text-ink-3">(no subject)</span>}
        </p>
        <p className="label-caps mb-1">Message</p>
        <div
          className="text-[13.5px] leading-relaxed text-ink-2 max-md:[overflow-wrap:anywhere] [&_a]:text-info [&_a]:underline [&_p]:mb-2.5"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.html) }}
        />
      </>
    );
  };

  return (
    <Modal onClose={onClose} width="620px" fullScreen>
      <ModalHeader
        title="Preview as recipient"
        subtitle={
          <>
            <span className="flex font-mono md:hidden">
              <EmailText email={email} />
            </span>
            <span className="font-mono max-md:hidden">{email}</span>
          </>
        }
        onClose={onClose}
      >
        <div className="mt-3 flex items-center gap-2">
          <Button
            size="icon"
            icon={FiChevronLeft}
            onClick={() => setIndex(index - 1)}
            disabled={index === 0}
            aria-label="Previous recipient"
            className="max-md:h-11 max-md:w-11"
          />
          <span className="min-w-16 text-center font-mono text-[12px] text-ink-2">
            {index + 1} of {count}
          </span>
          <Button
            size="icon"
            icon={FiChevronRight}
            onClick={() => setIndex(index + 1)}
            disabled={index >= count - 1}
            aria-label="Next recipient"
            className="max-md:h-11 max-md:w-11"
          />
        </div>
      </ModalHeader>
      <div ref={bodyRef} className="overflow-y-auto overscroll-contain px-4 py-5 md:px-5">{renderBody()}</div>
    </Modal>
  );
};

export default PreviewModal;
