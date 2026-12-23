import { useContext, useState } from "react";
import { FiMail, FiX } from "react-icons/fi";
import { userContext } from "../../context/userContext.js";
import InstallAddonButton from "../common/InstallAddonButton.jsx";

const STORAGE_KEY = "mailtracker-addon-onboarding-dismissed";

const AddonOnboarding = () => {
  const { accounts } = useContext(userContext);
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem(STORAGE_KEY) === "true",
  );

  // null means "never used". A missing field means the backend doesn't report
  // add-on use yet, so we don't show anything for it.
  const neverUsed =
    accounts.some((acc) => acc.addonLastSeenAt === null) &&
    !accounts.some((acc) => acc.addonLastSeenAt);

  if (dismissed || !neverUsed) return null;

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setDismissed(true);
  };

  return (
    <div className="flex items-center gap-3 shrink-0 bg-indigo-50 border border-indigo-100 rounded-[14px] px-4 py-3">
      <div className="w-9 h-9 rounded-xl bg-white border border-indigo-100 text-indigo-500 flex items-center justify-center shrink-0">
        <FiMail size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-bold text-slate-900">
          Get replies into MailTracker
        </p>
        <p className="text-[12px] text-slate-500 leading-relaxed">
          Install the MailTracker add-on in Gmail. When a reply arrives, open it
          with the MailTracker panel open and we&apos;ll record it here.
        </p>
      </div>
      <InstallAddonButton />
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white transition-colors shrink-0"
      >
        <FiX size={16} />
      </button>
    </div>
  );
};

export default AddonOnboarding;
