import { useContext, useState } from "react";
import { FiX } from "react-icons/fi";
import { userContext } from "../../context/userContext.js";
import InstallAddonButton from "../common/InstallAddonButton.jsx";
import { Postmark } from "../common/Logo.jsx";

const STORAGE_KEY = "mailtracker-addon-onboarding-dismissed";

const AddonOnboarding = () => {
  const { accounts } = useContext(userContext);
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem(STORAGE_KEY) === "true",
  );

  const neverUsed =
    accounts.some((acc) => acc.addonLastSeenAt === null) &&
    !accounts.some((acc) => acc.addonLastSeenAt);

  if (dismissed || !neverUsed) return null;

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setDismissed(true);
  };

  return (
    <div className="flex items-center gap-4 rounded-lg border border-line border-l-[3px] border-l-stamp bg-surface px-4 py-3">
      <Postmark size={26} className="shrink-0 text-stamp" />
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-semibold text-ink">Get replies into Mail Tracker</p>
        <p className="text-[12.5px] leading-relaxed text-ink-3">
          Install the add-on in Gmail. Open a reply with the Mail Tracker panel open and it&apos;s
          recorded here.
        </p>
      </div>
      <InstallAddonButton />
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink"
      >
        <FiX size={15} />
      </button>
    </div>
  );
};

export default AddonOnboarding;
