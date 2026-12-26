import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import { userContext } from "../context/userContext.js";
import EmptyState from "../components/common/EmptyState.jsx";
import Button from "../components/common/Button.jsx";

const RequireGmail = ({ children }) => {
  const { accounts } = useContext(userContext);
  const navigate = useNavigate();

  if (accounts?.length) return children;

  return (
    <div className="mx-auto mt-16 max-w-md rounded-lg border border-line bg-surface">
      <EmptyState
        icon={FiMail}
        title="Connect a Gmail account"
        description="Mail Tracker sends from your own Gmail address. Connect one to start sending and tracking applications."
        action={
          <Button variant="primary" onClick={() => navigate("/settings")}>
            Go to Settings
          </Button>
        }
      />
    </div>
  );
};

export default RequireGmail;
