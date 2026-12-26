import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiAlertCircle, FiCheckCircle, FiLogOut, FiMail, FiShield, FiTrash2, FiUser } from "react-icons/fi";
import { deleteGmailAccount } from "../utils/api.utils.js";
import { userContext } from "../context/userContext.js";
import { isTokenExpired } from "../utils/fileUtils.js";
import { formatRelativeTime } from "../utils/relativeTime.js";
import { toDate } from "../utils/recipient.js";
import InstallAddonButton from "../components/common/InstallAddonButton.jsx";
import Panel from "../components/common/Panel.jsx";
import Button from "../components/common/Button.jsx";
import Badge from "../components/common/Badge.jsx";
import Avatar from "../components/common/Avatar.jsx";
import EmailText from "../components/common/EmailText.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import Modal, { ModalFooter, ModalHeader } from "../components/common/Modal.jsx";
import useLogout from "../hooks/useLogout.js";

const GoogleIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

const DISCONNECT_EFFECTS = [
  "Emails can no longer be sent from this account.",
  "Replies to emails sent from it will no longer be recorded.",
  "Active campaigns using this account may be interrupted.",
];

const SCOPES = [
  {
    Icon: FiMail,
    title: "Send emails",
    desc: "Sends the emails you write from your Gmail address.",
  },
  {
    Icon: FiCheckCircle,
    title: "Record replies you open",
    desc: "When you open a reply in Gmail with the Mail Tracker add-on open, it's recorded here.",
  },
  {
    Icon: FiShield,
    title: "Never sees your password",
    desc: "You sign in with Google directly. We only receive an access token.",
  },
];

const DisconnectModal = ({ account, onConfirm, onCancel, isLoading }) => {
  if (!account) return null;
  const close = () => !isLoading && onCancel();

  return (
    <Modal onClose={close} width="440px">
      <ModalHeader title="Disconnect Gmail account?" onClose={close}>
        <p className="mt-0.5 truncate font-mono text-[12px] text-ink-3" title={account.email}>
          {account.email}
        </p>
      </ModalHeader>
      <div className="px-5 py-4">
        <ul className="flex flex-col gap-2">
          {DISCONNECT_EFFECTS.map((text) => (
            <li key={text} className="flex items-start gap-2.5 text-[13px] text-ink-2">
              <FiAlertCircle size={14} className="mt-0.5 shrink-0 text-bad" />
              {text}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-3">
          You can reconnect it at any time. Nothing is deleted from your Gmail.
        </p>
      </div>
      <ModalFooter>
        <Button onClick={close} disabled={isLoading}>
          Keep connected
        </Button>
        <Button variant="danger" icon={FiTrash2} loading={isLoading} onClick={onConfirm}>
          {isLoading ? "Disconnecting" : "Disconnect"}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

const API_URL = import.meta.env.VITE_BACKEND_URL;

const fmtDate = (d) =>
  toDate(d)?.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });

const addonNote = (acc) => {
  if (acc.addonLastSeenAt === null) return "Add-on not used yet";
  if (acc.addonLastSeenAt) return `Add-on used ${formatRelativeTime(acc.addonLastSeenAt)}`;
  return null;
};

const Settings = () => {
  const [pendingDisconnect, setPendingDisconnect] = useState(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const { accounts, fetchAccounts, demoMode } = useContext(userContext);
  const navigate = useNavigate();

  const handleConnectGmail = () => {
    if (demoMode) {
      toast.info("Demo mode — Gmail connection is simulated.");
      return;
    }
    const token = localStorage.getItem("token");

    if (!token || isTokenExpired(token)) {
      toast.error("Session expired. Please login again.");
      navigate("/");
      return;
    }

    window.location.href = `${API_URL}api/gmail/connect?token=${token}`;
  };

  const disconnect = async () => {
    if (demoMode) {
      toast.info("Demo mode — Gmail disconnection is simulated.");
      setPendingDisconnect(null);
      return;
    }
    if (!pendingDisconnect) return;
    setIsDisconnecting(true);
    try {
      await deleteGmailAccount(pendingDisconnect.gmailAccountId);
      await fetchAccounts();
      toast.success(`${pendingDisconnect.email} disconnected successfully.`);
      setPendingDisconnect(null);
    } catch (error) {
      toast.error("Failed to disconnect account. Please try again.");
      console.error("Error disconnecting account:", error);
    } finally {
      setIsDisconnecting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <DisconnectModal
        account={pendingDisconnect}
        onConfirm={disconnect}
        onCancel={() => setPendingDisconnect(null)}
        isLoading={isDisconnecting}
      />

      <Panel title="Gmail account">
        {accounts.length === 0 && (
          <EmptyState
            icon={FiMail}
            title="No Gmail account connected"
            description="Connect a Gmail account to send applications and record replies."
            action={
              <Button variant="primary" onClick={handleConnectGmail}>
                <GoogleIcon size={14} />
                Connect with Google
              </Button>
            }
          />
        )}

        {accounts.length > 0 && (
          <>
            <ul className="divide-y divide-line">
              {accounts.map((acc) => {
                const note = addonNote(acc);
                const connected = fmtDate(acc.connectedAt);
                return (
                  <li key={acc.gmailAccountId} className="flex items-center gap-3 px-4 py-3.5">
                    <Avatar name={acc.email} size="lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <p className="truncate font-mono text-[13px] text-ink" title={acc.email}>
                          {acc.email}
                        </p>
                        {acc.needsReconnect === true ? (
                          <Badge tone="warn">Reconnect needed</Badge>
                        ) : (
                          <Badge tone="ok">Active</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-[12px] text-ink-3">
                        {[connected && `Connected ${connected}`, note].filter(Boolean).join(" · ")}
                      </p>
                      {acc.needsReconnect === true && (
                        <p className="mt-1 text-[12px] text-warn">
                          Reconnect to update Gmail permissions.
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {acc.needsReconnect === true && (
                        <Button size="sm" variant="primary" onClick={handleConnectGmail}>
                          Reconnect
                        </Button>
                      )}
                      {acc.addonLastSeenAt === null && <InstallAddonButton />}
                      <Button
                        size="icon"
                        variant="ghost"
                        icon={FiTrash2}
                        onClick={() => setPendingDisconnect(acc)}
                        aria-label={`Disconnect ${acc.email}`}
                        title="Disconnect account"
                        className="hover:text-bad!"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="border-t border-line px-4 py-2.5 text-[12px] text-ink-3">
              Install the add-on in your connected Gmail account.
            </p>
          </>
        )}
      </Panel>

      <Panel title="What Mail Tracker can do">
        <ul className="divide-y divide-line">
          {SCOPES.map(({ Icon, title, desc }) => (
            <li key={title} className="flex items-start gap-3 px-4 py-3.5">
              <Icon size={16} className="mt-0.5 shrink-0 text-ink-3" />
              <div>
                <p className="text-[13px] font-medium text-ink">{title}</p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-3">{desc}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="border-t border-line px-4 py-2.5 text-[12px] text-ink-3">
          Access uses Google OAuth. You can revoke it at any time at{" "}
          <a
            href="https://myaccount.google.com/permissions"
            target="_blank"
            rel="noreferrer"
            className="font-mono text-ink underline underline-offset-2 hover:text-stamp"
          >
            myaccount.google.com/permissions
          </a>
          .
        </p>
      </Panel>

      <PhoneAccount />
    </div>
  );
};

// Below md the sidebar (and its account row) is hidden, so the account and
// "Log out" live here, as in native apps' settings. Desktop keeps the sidebar's.
const PhoneAccount = () => {
  const { userName, demoMode } = useContext(userContext);
  const logout = useLogout();

  return (
    <Panel title="Account" className="md:hidden">
      <div className="flex items-center gap-3 px-4 py-3.5">
        <Avatar
          name={userName}
          size="lg"
          className="rounded-full!"
          fallback={<FiUser size={18} aria-hidden="true" />}
        />
        {/* The Gmail address is already in the panel above. A token without a
            name gives an email here: cut in the middle so the domain stays.
            A long name wraps (two lines at most): touch has no tooltip. The
            badge sits below, as a native profile row's subtitle, so the name
            gets the full width. */}
        <div className="min-w-0 flex-1">
          {userName?.includes("@") ? (
            <p className="text-[15px] font-medium text-ink">
              <EmailText email={userName} />
            </p>
          ) : (
            <p className="line-clamp-2 text-[15px] font-medium leading-snug text-ink [overflow-wrap:anywhere]">
              {userName || "You"}
            </p>
          )}
          {demoMode && (
            <Badge tone="accent" className="mt-1">
              Demo
            </Badge>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={logout}
        className="flex h-12 w-full items-center gap-3 border-t border-line px-4 text-[15px] text-bad active:bg-bad-tint"
      >
        <FiLogOut size={17} aria-hidden="true" />
        {demoMode ? "Exit demo" : "Log out"}
      </button>
    </Panel>
  );
};

export default Settings;
