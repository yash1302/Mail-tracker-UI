import { FiExternalLink } from "react-icons/fi";
import { ADDON_INSTALL_URL } from "../../utils/api.config.js";
import Button from "./Button.jsx";

const InstallAddonButton = ({ className = "" }) => {
  if (!ADDON_INSTALL_URL) return null;

  return (
    <Button size="sm" icon={FiExternalLink} href={ADDON_INSTALL_URL} className={className}>
      Install add-on
    </Button>
  );
};

export default InstallAddonButton;
