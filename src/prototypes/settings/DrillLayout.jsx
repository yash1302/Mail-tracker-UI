// Layout 2, "Drill in": axis = hierarchy. Like Android Settings and Gmail's
// "Manage accounts", the top page is a short list of rows with a summary of
// each; a row pushes a full-screen sub-page (Gmail account, Permissions) with
// an entity header, at most two actions, details and Disconnect at the foot.
import { useState } from "react";
import { FiChevronLeft, FiChevronRight, FiExternalLink, FiLogOut, FiMail, FiShield } from "react-icons/fi";
import Badge from "../../components/common/Badge.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import { ActionRow, DisconnectConfirm, LogoutConfirm, Section, UserAvatar, UserName } from "./parts.jsx";
import {
  GoogleIcon,
  PERMISSIONS_URL,
  SCOPES,
  addonNote,
  fmtDate,
  useConfirm,
  useLayer,
  useProtoAccounts,
  useSettingsActions,
} from "./shared.js";

const SubPage = ({ title, onBack, children }) => {
  useLayer(true, onBack);
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="proto-push fixed inset-0 z-40 flex flex-col bg-paper">
      <header className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-line bg-surface px-1">
        <button
          type="button"
          onClick={onBack}
          className="flex h-11 items-center gap-0.5 justify-self-start rounded-md pl-1.5 pr-3 text-[15px] text-ink-2 active:bg-paper-2"
        >
          <FiChevronLeft size={20} /> Settings
        </button>
        <h2 className="text-[17px] font-semibold text-ink">{title}</h2>
      </header>
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-6">
        {children}
      </div>
    </div>
  );
};

const Detail = ({ label, children }) => (
  <div className="border-b border-line px-4 py-3 last:border-b-0">
    <p className="text-[12px] text-ink-3">{label}</p>
    <div className="mt-0.5 text-[15px] text-ink [overflow-wrap:anywhere]">{children}</div>
  </div>
);

const AccountPage = ({ acc, actions: a, onBack }) => {
  const [disconnecting, setDisconnecting] = useConfirm();
  const actions = [
    acc.needsReconnect && { label: "Reconnect", primary: true, onClick: a.connect },
    acc.addonLastSeenAt === null && { label: "Install add-on", icon: FiExternalLink, onClick: a.installAddon },
  ].filter(Boolean);
  return (
    <SubPage title="Gmail account" onBack={onBack}>
      <div className="flex flex-col items-center text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-surface">
          <GoogleIcon size={26} />
        </span>
        <p className="mt-3 font-mono text-[15px] leading-snug text-ink [overflow-wrap:anywhere]">{acc.email}</p>
        <div className="mt-1.5">
          {acc.needsReconnect ? <Badge tone="warn">Reconnect needed</Badge> : <Badge tone="ok">Active</Badge>}
        </div>
        {acc.needsReconnect && <p className="mt-2 text-[13px] text-warn">Reconnect to update Gmail permissions.</p>}
        {actions.length > 0 && (
          <div className="mt-4 flex w-full gap-2">
            {actions.map(({ label, primary, icon: Icon, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className={`flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border text-[14px] font-medium active:opacity-70 ${
                  primary ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink"
                }`}
              >
                {Icon && <Icon size={15} />} {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <Section note="Install the add-on in your connected Gmail account.">
        <Detail label="Connected">{fmtDate(acc.connectedAt) || "—"}</Detail>
        <Detail label="Gmail add-on">{addonNote(acc) || "—"}</Detail>
      </Section>
      <button
        type="button"
        onClick={() => setDisconnecting(acc)}
        className="h-11 w-full rounded-lg border border-bad/40 bg-surface text-[15px] font-medium text-bad active:bg-bad-tint"
      >
        Disconnect account
      </button>
      {disconnecting && (
        <DisconnectConfirm
          account={acc}
          onClose={() => setDisconnecting(null)}
          onConfirm={() => {
            setDisconnecting(null);
            a.disconnect();
          }}
        />
      )}
    </SubPage>
  );
};

const PermissionsPage = ({ onBack }) => (
  <SubPage title="Permissions" onBack={onBack}>
    <Section
      title="What Mail Tracker can do"
      note="Access uses Google OAuth. You can revoke it at any time in your Google account."
    >
      <ul>
        {SCOPES.map(({ Icon, title, desc }) => (
          <li key={title} className="flex items-start gap-3 border-b border-line px-4 py-3 last:border-b-0">
            <Icon size={17} className="mt-0.5 shrink-0 text-ink-3" />
            <div>
              <p className="text-[15px] leading-5 text-ink">{title}</p>
              <p className="mt-0.5 text-[13px] leading-5 text-ink-3">{desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
    <Section>
      <ActionRow icon={FiExternalLink} label="Manage access in Google" sub="myaccount.google.com/permissions" href={PERMISSIONS_URL} />
    </Section>
  </SubPage>
);

const DrillLayout = () => {
  const accounts = useProtoAccounts();
  const a = useSettingsActions();
  const [open, setOpen] = useState(null); // account object or "permissions"
  const [leaving, setLeaving] = useConfirm();
  const acc = accounts[0];

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 pb-5">
      <div className="flex flex-col items-center pt-2 text-center">
        <UserAvatar name={a.userName} className="h-16! w-16! text-[20px]!" />
        <UserName name={a.userName} className="mt-3 max-w-full text-[20px] font-semibold" />
        {a.demoMode && <Badge tone="accent" className="mt-1.5">Demo</Badge>}
      </div>

      <Section>
        {acc ? (
          <button
            type="button"
            onClick={() => setOpen(acc)}
            className="flex min-h-14 w-full items-center gap-3 border-b border-line px-4 py-2.5 text-left active:bg-paper"
          >
            <FiMail size={17} className="shrink-0 text-ink" aria-hidden="true" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[15px] leading-5 text-ink">Gmail account</span>
              <span className="flex min-w-0 font-mono text-[13px] leading-5 text-ink-3">
                <EmailText email={acc.email} />
              </span>
            </span>
            {acc.needsReconnect && <Badge tone="warn">Reconnect</Badge>}
            <FiChevronRight size={16} className="shrink-0 text-ink-3" aria-hidden="true" />
          </button>
        ) : (
          <ActionRow icon={GoogleIconRow} label="Connect a Gmail account" sub="To send emails and record replies" onClick={a.connect} chevron />
        )}
        <ActionRow
          icon={FiShield}
          label="Permissions"
          sub="Send emails, record replies"
          chevron
          onClick={() => setOpen("permissions")}
        />
      </Section>

      <Section>
        <ActionRow icon={FiLogOut} tone="bad" label={a.logoutLabel} onClick={() => setLeaving(true)} />
      </Section>

      {open === "permissions" && <PermissionsPage onBack={() => setOpen(null)} />}
      {open && open !== "permissions" && <AccountPage acc={open} actions={a} onBack={() => setOpen(null)} />}
      {leaving && <LogoutConfirm demoMode={a.demoMode} onClose={() => setLeaving(null)} onConfirm={a.logout} />}
    </div>
  );
};

const GoogleIconRow = () => <GoogleIcon size={17} />;
export default DrillLayout;
