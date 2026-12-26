import Modal, { ModalFooter } from "../common/Modal.jsx";
import Button from "../common/Button.jsx";

const MAX_LISTED = 8;

const MissingValuesDialog = ({ missing, total, onFix, onSkip, onBlank }) => {
  const skipCount = missing.length;
  const allMissing = total > 0 && skipCount >= total;

  return (
    <Modal onClose={onFix} width="460px">
      <div className="px-5 py-5">
        <h3 className="text-[15px] font-semibold text-ink">
          {skipCount} recipient{skipCount === 1 ? " is" : "s are"} missing values
        </h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
          Nothing has been sent. Fill in the missing values, or choose how to handle these
          recipients.
        </p>
        <ul className="mt-3 flex max-h-44 flex-col gap-1 overflow-y-auto rounded-md border border-line bg-paper p-2.5">
          {missing.slice(0, MAX_LISTED).map((m) => (
            <li key={m.email} className="text-[12.5px] text-ink-2">
              <span className="font-mono text-ink">{m.email}</span>{" "}
              <span className="font-mono text-[12px] text-bad">
                {m.missing.map((k) => `{{${k}}}`).join(", ")}
              </span>
            </li>
          ))}
          {skipCount > MAX_LISTED && (
            <li className="text-[12px] text-ink-3">and {skipCount - MAX_LISTED} more</li>
          )}
        </ul>
      </div>
      <ModalFooter>
        <Button onClick={onBlank}>Send with blanks</Button>
        <Button
          onClick={onSkip}
          disabled={allMissing}
          title={allMissing ? "Every recipient is missing values" : undefined}
        >
          Skip {skipCount === 1 ? "this recipient" : `those ${skipCount}`}
        </Button>
        <Button variant="primary" onClick={onFix}>
          Fix values
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default MissingValuesDialog;
