import Modal, { ModalFooter } from "./Modal.jsx";
import Button from "./Button.jsx";

const ConfirmDialog = ({
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  loading = false,
  onConfirm,
  onClose,
}) => (
  <Modal onClose={() => !loading && onClose()} width="420px">
    <div className="px-5 py-5">
      <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
      <div className="mt-1.5 text-[13px] leading-relaxed text-ink-2 max-md:[overflow-wrap:anywhere]">{message}</div>
    </div>
    <ModalFooter>
      <Button onClick={onClose} disabled={loading}>
        {cancelLabel}
      </Button>
      <Button
        variant={danger ? "danger" : "primary"}
        onClick={onConfirm}
        loading={loading}
      >
        {confirmLabel}
      </Button>
    </ModalFooter>
  </Modal>
);

export default ConfirmDialog;
