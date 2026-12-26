// Layout 3, "Account card": axis = one card + bottom sheets. Like Google's
// account card in Gmail, you and your connected Gmail are one card at the
// top, with the one thing to do next (Reconnect / Install add-on) as a full
// button inside it. Everything else ("Manage account", Log out) opens a
// bottom action sheet; the destructive choice sits on top of it, Cancel at the
// bottom (Apple HIG action sheets). Permissions fold into one disclosure row.
import { useState } from "react";
import { FiChevronDown, FiExternalLink, FiLogOut, FiRefreshCw, FiSettings, FiTrash2 } from "react-icons/fi";
import Badge from "../../components/common/Badge.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import { Section, UserAvatar, UserName } from "./parts.jsx";
import {
  DISCONNECT_EFFECTS,
  GoogleIcon,
  PERMISSIONS_URL,
  SCOPES,
  statusLine,
  useConfirm,
  useProtoAccounts,
  useSettingsActions,
} from "./shared.js";

// Bottom action sheet: grabber, optional title/message, rows, separate Cancel.
const Sheet = ({ title, message, children, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-end" onClick={onClose}>
    <div className="proto-scrim absolute inset-0 bg-ink/35" aria-hidden="true" />
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => e.stopPropagation()}
      className="proto-sheet relative w-full rounded-t-2xl bg-paper px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2"
    >
      <div className="mx-auto mb-2 h-1 w-9 rounded-full bg-line-strong" aria-hidden="true" />
      <div className="overflow-hidden rounded-xl bg-surface">
        {(title || message) && (
          <div className="border-b border-line px-4 py-3 text-center">
            {title && <p className="text-[13px] font-semibold text-ink-2 [overflow-wrap:anywhere]">{title}</p>}
            {message && <div className="mt-1 text-[13px] leading-5 text-ink-3">{message}</div>}
          </div>
        )}
        {children}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="mt-2 h-12 w-full rounded-xl bg-surface text-[16px] font-semibold text-ink active:bg-paper-2"
      >
        Cancel
      </button>
    </div>
  </div>
);

const SheetButton = ({ icon: Icon, tone = "ink", children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex h-12 w-full items-center justify-center gap-2 border-b border-line text-[16px] last:border-b-0 active:bg-paper ${
      tone === "bad" ? "font-medium text-bad" : "text-ink"
    }`}
  >
    {Icon && <Icon size={16} aria-hidden="true" />}
    {children}
  </button>
);

const CardLayout = () => {
  const accounts = useProtoAccounts();
  const a = useSettingsActions();
  const acc = accounts[0];
  const [sheet, setSheet] = useConfirm(); // "manage" | "disconnect" | "logout"
  const [scopesOpen, setScopesOpen] = useState(false);

  const next = acc?.needsReconnect
    ? { label: "Reconnect Gmail", icon: FiRefreshCw, onClick: a.connect, primary: true }
    : acc?.addonLastSeenAt === null
      ? { label: "Install the Gmail add-on", icon: FiExternalLink, onClick: a.installAddon }
      : null;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 pb-5">
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex items-center gap-3 px-4 pb-3 pt-4">
          <UserAvatar name={a.userName} className="h-14! w-14! text-[18px]!" />
          <div className="min-w-0 flex-1">
            <UserName name={a.userName} className="text-[17px] font-semibold" />
            {a.demoMode && <Badge tone="accent" className="mt-1">Demo</Badge>}
          </div>
        </div>

        {acc ? (
          <div className="mx-3 mb-3 rounded-xl bg-paper px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <GoogleIcon size={18} />
              <p className="flex min-w-0 flex-1 font-mono text-[14px] leading-5 text-ink">
                <EmailText email={acc.email} />
              </p>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 pl-[28px]">
              {acc.needsReconnect ? <Badge tone="warn">Reconnect needed</Badge> : <Badge tone="ok">Active</Badge>}
              {statusLine(acc) && <span className="text-[12.5px] text-ink-3">{statusLine(acc)}</span>}
            </div>
          </div>
        ) : (
          <p className="mx-4 mb-3 text-[13px] leading-5 text-ink-3">
            No Gmail account connected. Connect one to send applications and record replies.
          </p>
        )}

        <div className="flex flex-col gap-2 border-t border-line p-3">
          {!acc && (
            <button
              type="button"
              onClick={a.connect}
              className="flex h-11 items-center justify-center gap-2 rounded-lg border border-ink bg-ink text-[15px] font-medium text-white active:opacity-80"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white">
                <GoogleIcon size={13} />
              </span>
              Connect with Google
            </button>
          )}
          {next && (
            <button
              type="button"
              onClick={next.onClick}
              className={`flex h-11 items-center justify-center gap-2 rounded-lg border text-[15px] font-medium active:opacity-80 ${
                next.primary ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink"
              }`}
            >
              <next.icon size={16} /> {next.label}
            </button>
          )}
          {acc && (
            <button
              type="button"
              onClick={() => setSheet("manage")}
              className="flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-surface text-[15px] font-medium text-ink active:bg-paper"
            >
              <FiSettings size={16} /> Manage account
            </button>
          )}
        </div>
      </div>

      <Section>
        <button
          type="button"
          aria-expanded={scopesOpen}
          onClick={() => setScopesOpen((o) => !o)}
          className="flex min-h-12 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-paper"
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[15px] leading-5 text-ink">What Mail Tracker can do</span>
            <span className="text-[13px] leading-5 text-ink-3">Send emails, record replies. Never your password.</span>
          </span>
          <FiChevronDown
            size={17}
            className={`shrink-0 text-ink-3 transition-transform duration-200 ${scopesOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        {scopesOpen && (
          <div className="border-t border-line">
            <ul>
              {SCOPES.map(({ Icon, title, desc }) => (
                <li key={title} className="flex items-start gap-3 border-b border-line px-4 py-3">
                  <Icon size={17} className="mt-0.5 shrink-0 text-ink-3" />
                  <div>
                    <p className="text-[15px] leading-5 text-ink">{title}</p>
                    <p className="mt-0.5 text-[13px] leading-5 text-ink-3">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
            <a
              href={PERMISSIONS_URL}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-12 items-center gap-3 px-4 text-[15px] text-ink active:bg-paper"
            >
              <FiExternalLink size={16} className="text-ink-3" /> Revoke access in Google
            </a>
          </div>
        )}
      </Section>

      <button
        type="button"
        onClick={() => setSheet("logout")}
        className="flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface text-[15px] font-medium text-bad active:bg-bad-tint"
      >
        <FiLogOut size={16} /> {a.logoutLabel}
      </button>

      {sheet === "manage" && acc && (
        <Sheet title={<EmailText email={acc.email} />} onClose={() => setSheet(null)}>
          <SheetButton tone="bad" icon={FiTrash2} onClick={() => setSheet("disconnect")}>
            Disconnect account
          </SheetButton>
          <SheetButton
            icon={FiRefreshCw}
            onClick={() => {
              setSheet(null);
              a.connect();
            }}
          >
            Reconnect
          </SheetButton>
        </Sheet>
      )}
      {sheet === "disconnect" && acc && (
        <Sheet
          title="Disconnect this Gmail account?"
          message={
            <ul className="mt-1 flex flex-col gap-1 text-left">
              {DISCONNECT_EFFECTS.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          }
          onClose={() => setSheet(null)}
        >
          <SheetButton
            tone="bad"
            onClick={() => {
              setSheet(null);
              a.disconnect();
            }}
          >
            Disconnect
          </SheetButton>
        </Sheet>
      )}
      {sheet === "logout" && (
        <Sheet
          title={a.demoMode ? "Exit the demo?" : "Log out of Mail Tracker?"}
          onClose={() => setSheet(null)}
        >
          <SheetButton tone="bad" onClick={a.logout}>{a.logoutLabel}</SheetButton>
        </Sheet>
      )}
    </div>
  );
};

export default CardLayout;
