import { FiExternalLink } from "react-icons/fi";
import Button from "../../components/common/Button.jsx";
import { simulated } from "./shared.js";

// Demo mode has no add-on install link, so the prototype's button only toasts.
const InstallButton = ({ className = "", size = "md" }) => (
  <Button size={size} icon={FiExternalLink} onClick={simulated} className={className}>
    Install add-on
  </Button>
);

export default InstallButton;
