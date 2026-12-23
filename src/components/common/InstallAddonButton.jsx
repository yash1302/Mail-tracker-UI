import { FiExternalLink } from "react-icons/fi";
import { ADDON_INSTALL_URL } from "../../utils/api.config.js";

// Renders nothing until the add-on is published and its URL is configured.
const InstallAddonButton = () => {
  if (!ADDON_INSTALL_URL) return null;

  return (
    <a
      href={ADDON_INSTALL_URL}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold transition"
    >
      <FiExternalLink size={12} />
      Install add-on
    </a>
  );
};

export default InstallAddonButton;
