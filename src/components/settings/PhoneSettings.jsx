// Phone Settings (below md): one scrolling page of inset-grouped sections, as
// in iOS Settings and Android's account screens. Who you are at the top, the
// Gmail account with its actions as full-width rows, what the app can do, and
// Log out alone at the foot. Desktop keeps its panels (Settings.jsx).
import { useContext } from "react";
import { FiExternalLink, FiLogOut, FiRefreshCw, FiTrash2, FiUser } from "react-icons/fi";
import { userContext } from "../../context/userContext.js";
import { ADDON_INSTALL_URL } from "../../utils/api.config.js";
import Avatar from "../common/Avatar.jsx";
import Badge from "../common/Badge.jsx";
import EmailText from "../common/EmailText.jsx";
import GoogleIcon from "./GoogleIcon.jsx";
import { PERMISSIONS_URL, SCOPES, statusLine } from "./settingsShared.js";

// Small title above a rounded card, optional note below.
const Section = ({ title, note, children }) => (
  <section className="flex flex-col gap-1.5">
    {title && <h2 className="px-1 text-[13.5px] font-semibold text-ink">{title}</h2>}
    <div className="overflow-hidden rounded-xl border border-line bg-surface">{children}</div>
    {note && <p className="px-1 text-[12.5px] leading-relaxed text-ink-3">{note}</p>}
  </section>
);

const TONE = { ink: "text-ink", bad: "text-bad", stamp: "text-stamp-dark" };

// A whole-width 48px row inside a Section card: a button, or a link when `href`.
const ActionRow = ({ icon: Icon, label, sub, tone = "ink", onClick, href }) => {
  const cls = `flex min-h-12 w-full items-center gap-3 border-b border-line px-4 py-2.5 text-left last:border-b-0 transition-colors duration-100 active:bg-paper ${TONE[tone]}`;
  const body = (
    <>
      {Icon && <Icon size={17} className="shrink-0" aria-hidden="true" />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[15px] leading-5">{label}</span>
        {sub && <span className="mt-0.5 text-[13px] leading-5 text-ink-3">{sub}</span>}
      </span>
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

// The user's own name: an address used as the name is cut in the middle so the
// domain stays; a long name wraps to two lines (touch has no tooltip).
const UserName = ({ name }) =>
  name?.includes("@") ? (
    <p className="flex min-w-0 text-[17px] font-medium text-ink">
      <EmailText email={name} />
    </p>
  ) : (
    <p className="line-clamp-2 text-[17px] font-medium leading-snug text-ink [overflow-wrap:anywhere]">
      {name || "You"}
    </p>
  );

const PhoneSettings = ({ accounts, onConnect, onDisconnect, onLogout }) => {
  const { userName, demoMode } = useContext(userContext);

  return (
    <div className="flex flex-col gap-6 pb-2 md:hidden">
      {/* Who you are: the entity at the top. */}
      <div className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3.5">
        <Avatar
          name={userName}
          size="lg"
          className="h-12! w-12! rounded-full! text-[16px]!"
          fallback={<FiUser size={18} aria-hidden="true" />}
        />
        <div className="min-w-0 flex-1">
          <UserName name={userName} />
          {demoMode ? (
            <Badge tone="accent" className="mt-1">
              Demo
            </Badge>
          ) : (
            <p className="text-[13px] text-ink-3">Signed in</p>
          )}
        </div>
      </div>

      <Section
        title="Gmail account"
        note={accounts.length > 0 ? "Install the add-on in your connected Gmail account." : null}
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
              onClick={onConnect}
              className="flex min-h-12 w-full items-center gap-3 border-t border-line px-4 text-[15px] font-medium text-ink transition-colors duration-100 active:bg-paper"
            >
              <GoogleIcon size={17} /> Connect with Google
            </button>
          </>
        )}
        {accounts.map((acc) => {
          const status = statusLine(acc);
          const reconnect = acc.needsReconnect === true;
          return (
            <div key={acc.gmailAccountId} className="border-b border-line last:border-b-0">
              <div className="flex items-start gap-3 border-b border-line px-4 py-3.5">
                <Avatar name={acc.email} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 font-mono text-[14px] leading-5 text-ink">
                    <EmailText email={acc.email} />
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    {reconnect ? <Badge tone="warn">Reconnect needed</Badge> : <Badge tone="ok">Active</Badge>}
                    {status && <span className="text-[13px] leading-5 text-ink-3">{status}</span>}
                  </div>
                </div>
              </div>
              {reconnect && (
                <ActionRow
                  icon={FiRefreshCw}
                  tone="stamp"
                  label="Reconnect"
                  sub="Update Gmail permissions"
                  onClick={onConnect}
                />
              )}
              {acc.addonLastSeenAt === null && ADDON_INSTALL_URL && (
                <ActionRow icon={FiExternalLink} label="Install the Gmail add-on" href={ADDON_INSTALL_URL} />
              )}
              <ActionRow icon={FiTrash2} tone="bad" label="Disconnect" onClick={() => onDisconnect(acc)} />
            </div>
          );
        })}
      </Section>

      <Section
        title="What Mail Tracker can do"
        note={
          <>
            Access uses Google OAuth. You can revoke it at any time at{" "}
            {/* The padding gives the link a 44px tall tap area without moving the text. */}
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
              <Icon size={17} className="mt-0.5 shrink-0 text-ink-3" aria-hidden="true" />
              <div>
                <p className="text-[15px] leading-5 text-ink">{title}</p>
                <p className="mt-0.5 text-[13px] leading-5 text-ink-3">{desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <ActionRow icon={FiLogOut} tone="bad" label={demoMode ? "Exit demo" : "Log out"} onClick={onLogout} />
      </Section>
    </div>
  );
};

export default PhoneSettings;
