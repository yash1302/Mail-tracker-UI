import Modal, { ModalFooter } from "../common/Modal.jsx";
import Button from "../common/Button.jsx";
import SplitEmail from "./SplitEmail.jsx";
import useBackClose from "../../hooks/useBackClose.js";

const MAX_LISTED = 8;
// Phones list fewer, so the dialog and its buttons fit without scrolling.
const PHONE_LISTED = 5;

// Thousands separators ("1,284") on phones only; desktop keeps its plain count.
const Count = ({ n }) => (
  <>
    <span className="md:hidden">{n.toLocaleString()}</span>
    <span className="max-md:hidden">{n}</span>
  </>
);

const MissingValuesDialog = ({ missing, total, onFix, onSkip, onBlank }) => {
  const skipCount = missing.length;
  const allMissing = total > 0 && skipCount >= total;
  // Phones: Back closes the dialog, the same as "Fix values".
  useBackClose(1, onFix);
  // Below md the buttons stack full width, the main one on top (native dialog order).
  const button = "max-md:h-11 max-md:justify-center";

  return (
    <Modal onClose={onFix} width="460px">
      <div className="px-5 py-5 max-md:min-h-0 max-md:overflow-y-auto max-md:overscroll-contain">
        <h3 className="text-[15px] font-semibold text-ink">
          <Count n={skipCount} /> recipient{skipCount === 1 ? " is" : "s are"} missing values
        </h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
          Nothing has been sent. Fill in the missing values, or choose how to handle these
          recipients.
        </p>
        <ul className="mt-3 flex flex-col gap-1 rounded-md border border-line bg-paper p-2.5 max-md:gap-2 md:max-h-44 md:overflow-y-auto">
          {missing.slice(0, MAX_LISTED).map((m, i) => (
            <li
              key={m.email}
              className={`text-[12.5px] text-ink-2 max-md:flex max-md:min-w-0 max-md:flex-col ${
                i >= PHONE_LISTED ? "max-md:hidden" : ""
              }`}
            >
              {/* Phones: the address over two lines (SplitEmail), the missing values under it. */}
              <SplitEmail email={m.email} className="font-mono text-ink" />
              <span className="font-mono text-ink max-md:hidden">{m.email}</span>{" "}
              <span className="font-mono text-[12px] text-bad">
                {m.missing.map((k) => `{{${k}}}`).join(", ")}
              </span>
            </li>
          ))}
          {skipCount > MAX_LISTED && (
            <li className="text-[12px] text-ink-3 max-md:hidden">
              and {skipCount - MAX_LISTED} more
            </li>
          )}
          {skipCount > PHONE_LISTED && (
            <li className="text-[12px] text-ink-3 md:hidden">
              and {(skipCount - PHONE_LISTED).toLocaleString()} more
            </li>
          )}
        </ul>
      </div>
      <ModalFooter className="max-md:flex-col-reverse max-md:items-stretch">
        <Button onClick={onBlank} className={button}>
          Send with blanks
        </Button>
        <Button
          onClick={onSkip}
          className={button}
          disabled={allMissing}
          title={allMissing ? "Every recipient is missing values" : undefined}
        >
          {/* One span: like the plain text before, the label is a single flex item. */}
          <span>
            Skip {skipCount === 1 ? "this recipient" : <>those <Count n={skipCount} /></>}
          </span>
        </Button>
        <Button variant="primary" onClick={onFix} className={button}>
          Fix values
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default MissingValuesDialog;
