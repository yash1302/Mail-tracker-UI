// Small pieces shared by the three phone Settings layouts (dev only).
import { FiAlertCircle, FiChevronRight, FiUser } from "react-icons/fi";
import Avatar from "../../components/common/Avatar.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import { DISCONNECT_EFFECTS } from "./shared.js";

// Inset-grouped section: small title above a rounded card, optional note below.
export const Section = ({ title, note, children }) => (
  <section className="flex flex-col gap-1.5">
    {title && <h2 className="px-1 text-[13.5px] font-semibold text-ink">{title}</h2>}
    <div className="overflow-hidden rounded-xl border border-line bg-surface">{children}</div>
    {note && <p className="px-1 text-[12.5px] leading-relaxed text-ink-3">{note}</p>}
  </section>
);

// A tappable 48px row inside a Section card.
export const ActionRow = ({ icon: Icon, label, sub, tone = "ink", chevron = false, onClick, href }) => {
  const color = { ink: "text-ink", bad: "text-bad", stamp: "text-stamp-dark" }[tone];
  const cls = `flex min-h-12 w-full items-center gap-3 border-b border-line px-4 py-2.5 text-left last:border-b-0 transition-colors duration-100 active:bg-paper ${color}`;
  const body = (
    <>
      {Icon && <Icon size={17} className="shrink-0" aria-hidden="true" />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[15px] leading-5">{label}</span>
        {sub && <span className="mt-0.5 text-[13px] leading-5 text-ink-3">{sub}</span>}
      </span>
      {chevron && <FiChevronRight size={16} className="shrink-0 text-ink-3" aria-hidden="true" />}
    </>
  );
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {body}
    </button>
  );
};

export const UserAvatar = ({ name, className = "" }) => (
  <Avatar name={name} size="lg" className={`rounded-full! ${className}`} fallback={<FiUser size={18} aria-hidden="true" />} />
);

// The user's own name: an email used as the name is cut in the middle, a long name wraps.
export const UserName = ({ name, className = "" }) =>
  name?.includes("@") ? (
    <p className={`flex min-w-0 font-medium text-ink ${className}`}>
      <EmailText email={name} />
    </p>
  ) : (
    <p className={`line-clamp-2 font-medium leading-snug text-ink [overflow-wrap:anywhere] ${className}`}>{name || "You"}</p>
  );

export const DisconnectConfirm = ({ account, onConfirm, onClose }) => (
  <ConfirmDialog
    title="Disconnect Gmail account?"
    danger
    confirmLabel="Disconnect"
    cancelLabel="Keep connected"
    onConfirm={onConfirm}
    onClose={onClose}
    message={
      <>
        <p className="font-mono text-[12px] text-ink-3 [overflow-wrap:anywhere]">{account.email}</p>
        <ul className="mt-3 flex flex-col gap-2">
          {DISCONNECT_EFFECTS.map((t) => (
            <li key={t} className="flex items-start gap-2.5">
              <FiAlertCircle size={14} className="mt-1 shrink-0 text-bad" />
              {t}
            </li>
          ))}
        </ul>
      </>
    }
  />
);

export const LogoutConfirm = ({ demoMode, onConfirm, onClose }) => (
  <ConfirmDialog
    title={demoMode ? "Exit the demo?" : "Log out?"}
    message={demoMode ? "You'll go back to the start page. Nothing you did in the demo is kept." : "You'll need to sign in again to send emails."}
    confirmLabel={demoMode ? "Exit demo" : "Log out"}
    danger
    onConfirm={onConfirm}
    onClose={onClose}
  />
);
