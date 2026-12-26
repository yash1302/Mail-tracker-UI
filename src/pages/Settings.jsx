import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiAlertCircle, FiMail, FiTrash2 } from "react-icons/fi";
import { deleteGmailAccount } from "../utils/api.utils.js";
import { userContext } from "../context/userContext.js";
import { isTokenExpired } from "../utils/fileUtils.js";
import InstallAddonButton from "../components/common/InstallAddonButton.jsx";
import Panel from "../components/common/Panel.jsx";
import Button from "../components/common/Button.jsx";
import Badge from "../components/common/Badge.jsx";
import Avatar from "../components/common/Avatar.jsx";
import ConfirmDialog from "../components/common/ConfirmDialog.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import Modal, { ModalFooter, ModalHeader } from "../components/common/Modal.jsx";
import useLogout from "../hooks/useLogout.js";
import useBackClose from "../hooks/useBackClose.js";
import PhoneSettings from "../components/settings/PhoneSettings.jsx";
import GoogleIcon from "../components/settings/GoogleIcon.jsx";
import { DISCONNECT_EFFECTS, PERMISSIONS_URL, SCOPES, addonNote, fmtDate } from "../components/settings/settingsShared.js";
import { useDevAccounts } from "../dev/settingsFixtures.js";
import { AccountDataToggle } from "../dev/ScheduledDataToggle.jsx";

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
const PHONE = "(max-width: 767.98px)";

const Settings = () => {
  const [pendingDisconnect, setPendingDisconnect] = useState(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const {
    accounts: realAccounts,
    accountsStatus: realStatus,
    fetchAccounts,
    demoMode: realDemo,
  } = useContext(userContext);
  // Dev-only account states (?acct=); their actions are simulated like demo mode.
  const devAccounts = useDevAccounts();
  const accounts = devAccounts?.accounts ?? realAccounts;
  const accountsStatus = devAccounts?.status ?? realStatus;
  const demoMode = realDemo || Boolean(devAccounts);
  const navigate = useNavigate();
  const logout = useLogout();
  // Phones confirm with ConfirmDialog; Back closes it (desktop never pushes).
  const isPhone = window.matchMedia(PHONE).matches;
  useBackClose(pendingDisconnect || leaving ? 1 : 0, () => {
    if (isDisconnecting) return;
    setPendingDisconnect(null);
    setLeaving(false);
  });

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

  // Phones only: the account list failed to load; ask again.
  const retryAccounts = () => {
    if (demoMode) {
      toast.info("Demo mode — loading accounts is simulated.");
      return;
    }
    fetchAccounts();
  };

  // Close the confirm first and wait for its history entry to be dropped, or
  // that Back step would undo the logout's navigation to /landing.
  const confirmLogout = () => {
    setLeaving(false);
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      window.removeEventListener("popstate", go);
      logout();
    };
    window.addEventListener("popstate", go);
    setTimeout(go, 400);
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
      {import.meta.env.DEV && <AccountDataToggle />}
      {isPhone ? (
        pendingDisconnect && (
          <ConfirmDialog
            title="Disconnect Gmail account?"
            danger
            confirmLabel={isDisconnecting ? "Disconnecting" : "Disconnect"}
            cancelLabel="Keep connected"
            loading={isDisconnecting}
            onConfirm={disconnect}
            onClose={() => setPendingDisconnect(null)}
            message={
              <>
                {/* The full address, wrapped: touch has no tooltip. */}
                <p dir="ltr" className="font-mono text-[12px] text-ink-3 [overflow-wrap:anywhere]">{pendingDisconnect.email}</p>
                <ul className="mt-3 flex flex-col gap-2">
                  {DISCONNECT_EFFECTS.map((text) => (
                    <li key={text} className="flex items-start gap-2.5">
                      <FiAlertCircle size={14} className="mt-1 shrink-0 text-bad" aria-hidden="true" />
                      {text}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-ink-3">You can reconnect it at any time. Nothing is deleted from your Gmail.</p>
              </>
            }
          />
        )
      ) : (
        <DisconnectModal
          account={pendingDisconnect}
          onConfirm={disconnect}
          onCancel={() => setPendingDisconnect(null)}
          isLoading={isDisconnecting}
        />
      )}
      {/* Real demo mode, not the ?acct= fixtures: useLogout and the row label
          (PhoneSettings) go by the real one, so the confirm must too. */}
      {leaving && (
        <ConfirmDialog
          title={realDemo ? "Exit the demo?" : "Log out?"}
          message={
            realDemo
              ? "You'll go back to the start page. Nothing you did in the demo is kept."
              : "You'll need to sign in again to send emails."
          }
          confirmLabel={realDemo ? "Exit demo" : "Log out"}
          danger
          onConfirm={confirmLogout}
          onClose={() => setLeaving(false)}
        />
      )}

      <PhoneSettings
        accounts={accounts}
        status={accountsStatus}
        onRetry={retryAccounts}
        onConnect={handleConnectGmail}
        onDisconnect={setPendingDisconnect}
        onLogout={() => setLeaving(true)}
      />

      <Panel title="Gmail account" className="max-md:hidden">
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

      <Panel title="What Mail Tracker can do" className="max-md:hidden">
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
            href={PERMISSIONS_URL}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-ink underline underline-offset-2 hover:text-stamp"
          >
            myaccount.google.com/permissions
          </a>
          .
        </p>
      </Panel>

    </div>
  );
};

export default Settings;
