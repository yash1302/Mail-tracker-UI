import { FiExternalLink } from "react-icons/fi";
import Modal, { ModalFooter } from "../common/Modal.jsx";
import Button from "../common/Button.jsx";

const ReplyCheckDialog = ({ gmailUrl, marking = false, onReplied, onSend, onClose }) => (
  <Modal onClose={() => !marking && onClose()} width="480px">
    <div className="px-5 py-5">
      <h3 className="text-[15px] font-semibold text-ink">Has this person already replied?</h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
        Mail Tracker only knows about replies you opened with the add-on or marked yourself.
        Check Gmail before you send.
      </p>
    </div>
    <ModalFooter>
      {gmailUrl && (
        <Button variant="ghost" icon={FiExternalLink} href={gmailUrl} className="mr-auto">
          Open in Gmail
        </Button>
      )}
      <Button onClick={onReplied} loading={marking}>
        They replied
      </Button>
      <Button variant="primary" onClick={onSend} disabled={marking}>
        No reply, send follow-up
      </Button>
    </ModalFooter>
  </Modal>
);

export default ReplyCheckDialog;
