import { useContext, useState } from "react";
import { FiX } from "react-icons/fi";
import { userContext } from "../../context/userContext.js";
import InstallAddonButton from "../common/InstallAddonButton.jsx";
import { Postmark } from "../common/Logo.jsx";
import { useDevDashboard } from "../../dev/dashboardFixtures.js";

const STORAGE_KEY = "mailtracker-addon-onboarding-dismissed";

const AddonOnboarding = () => {
  const { accounts } = useContext(userContext);
  // Dev-only: ?dash=<state> shows the banner, which demo accounts never do.
  const forced = useDevDashboard() !== null;
  const [dismissed, setDismissed] = useState(
    () => !forced && localStorage.getItem(STORAGE_KEY) === "true",
  );

  const neverUsed =
    accounts.some((acc) => acc.addonLastSeenAt === null) &&
    !accounts.some((acc) => acc.addonLastSeenAt);

  if (dismissed || !(neverUsed || forced)) return null;

  const dismiss = () => {
    if (!forced) localStorage.setItem(STORAGE_KEY, "true");
    setDismissed(true);
  };

  // From md up: one row (logo, text, Install, ×). Phones: a card with the
  // logo in a tinted tile, a 44px × in the corner and a full-width Install
  // button under the text, so the text keeps the card's width.
  return (
    <div className="relative flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 md:flex-row md:items-center md:gap-4 md:rounded-lg md:border-l-[3px] md:border-l-stamp md:px-4 md:py-3">
      <div className="flex items-start gap-3 pr-8 md:contents">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-stamp-tint md:contents">
          <Postmark size={26} className="shrink-0 text-stamp max-md:h-5 max-md:w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold text-ink md:text-[13.5px]">Get replies into Mail Tracker</p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-ink-3 md:mt-0 md:text-[12.5px]">
            Install the add-on in Gmail. Open a reply with the Mail Tracker panel open and it&apos;s
            recorded here.
          </p>
        </div>
      </div>
      <InstallAddonButton className="max-md:h-11 max-md:w-full max-md:justify-center max-md:text-[14px]" />
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink max-md:absolute max-md:right-1 max-md:top-1 max-md:h-11 max-md:w-11 max-md:active:bg-paper-2"
      >
        <FiX size={15} />
      </button>
    </div>
  );
};

export default AddonOnboarding;
