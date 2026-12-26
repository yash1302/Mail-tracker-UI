// Layout 1, "Grouped": axis = one flat page. Like iOS Settings and Android's
// entity screens, everything is on one scrolling page in inset-grouped
// sections: who you are, the Gmail account with its actions as rows, what the
// app can do, and Log out alone at the foot. Nothing is behind a tap.
import { FiExternalLink, FiLogOut, FiRefreshCw, FiTrash2 } from "react-icons/fi";
import Badge from "../../components/common/Badge.jsx";
import Avatar from "../../components/common/Avatar.jsx";
import EmailText from "../../components/common/EmailText.jsx";
import { ActionRow, DisconnectConfirm, LogoutConfirm, Section, UserAvatar, UserName } from "./parts.jsx";
import { GoogleIcon, PERMISSIONS_URL, SCOPES, statusLine, useConfirm, useProtoAccounts, useSettingsActions } from "./shared.js";

const GroupedLayout = () => {
  const accounts = useProtoAccounts();
  const a = useSettingsActions();
  const [disconnecting, setDisconnecting] = useConfirm();
  const [leaving, setLeaving] = useConfirm();

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 pb-5">
      {/* Who you are: the entity at the top. */}
      <div className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3.5">
        <UserAvatar name={a.userName} className="h-12! w-12! text-[16px]!" />
        <div className="min-w-0 flex-1">
          <UserName name={a.userName} className="text-[17px]" />
          {a.demoMode ? (
            <Badge tone="accent" className="mt-1">Demo</Badge>
          ) : (
            <p className="text-[13px] text-ink-3">Signed in</p>
          )}
        </div>
      </div>

      <Section
        title="Gmail account"
        note={accounts.length ? "Install the add-on in your connected Gmail account." : null}
      >
        {accounts.length === 0 && (
          <>
            <div className="px-4 py-3.5">
              <p className="text-[15px] font-medium text-ink">No Gmail account connected</p>
              <p className="mt-0.5 text-[13px] leading-5 text-ink-3">
                Connect a Gmail account to send applications and record replies.
              </p>
            </div>
            <button
              type="button"
              onClick={a.connect}
              className="flex min-h-12 w-full items-center gap-3 border-t border-line px-4 text-[15px] font-medium text-ink active:bg-paper"
            >
              <GoogleIcon size={17} /> Connect with Google
            </button>
          </>
        )}
        {accounts.map((acc) => {
          const status = statusLine(acc);
          return (
            <div key={acc.gmailAccountId}>
              <div className="flex items-start gap-3 border-b border-line px-4 py-3.5">
                <Avatar name={acc.email} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 font-mono text-[14px] leading-5 text-ink">
                    <EmailText email={acc.email} />
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    {acc.needsReconnect ? <Badge tone="warn">Reconnect needed</Badge> : <Badge tone="ok">Active</Badge>}
                    {status && <span className="text-[13px] leading-5 text-ink-3">{status}</span>}
                  </div>
                </div>
              </div>
              {acc.needsReconnect && (
                <ActionRow icon={FiRefreshCw} tone="stamp" label="Reconnect" sub="Update Gmail permissions" onClick={a.connect} />
              )}
              {acc.addonLastSeenAt === null && (
                <ActionRow icon={FiExternalLink} label="Install the Gmail add-on" onClick={a.installAddon} />
              )}
              <ActionRow icon={FiTrash2} tone="bad" label="Disconnect" onClick={() => setDisconnecting(acc)} />
            </div>
          );
        })}
      </Section>

      <Section
        title="What Mail Tracker can do"
        note={
          <>
            Access uses Google OAuth. You can revoke it at any time at{" "}
            <a
              href={PERMISSIONS_URL}
              target="_blank"
              rel="noreferrer"
              className="-my-3 inline-block py-3 font-mono text-ink underline underline-offset-2"
            >
              myaccount.google.com/permissions
            </a>
            .
          </>
        }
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
        <ActionRow icon={FiLogOut} tone="bad" label={a.logoutLabel} onClick={() => setLeaving(true)} />
      </Section>

      {disconnecting && (
        <DisconnectConfirm
          account={disconnecting}
          onClose={() => setDisconnecting(null)}
          onConfirm={() => {
            setDisconnecting(null);
            a.disconnect();
          }}
        />
      )}
      {leaving && <LogoutConfirm demoMode={a.demoMode} onClose={() => setLeaving(null)} onConfirm={a.logout} />}
    </div>
  );
};

export default GroupedLayout;
