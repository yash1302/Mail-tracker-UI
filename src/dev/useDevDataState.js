import { useSearchParams } from "react-router-dom";
import { DATA_STATES } from "./composeFixtures.js";

// Dev-only: the /break-ui fixture chosen with ?data=<state>, or null for demo data.
export const useDevDataState = () => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return null;
  const value = params.get("data");
  return DATA_STATES.some(([key]) => key === value) && value !== "demo" ? value : null;
};

// Dev-only: ?dialog=<name> opens a dialog that is otherwise only reached by
// sending (e.g. "missing" for MissingValuesDialog). Needs a ?data= fixture too.
export const useDevDialog = () => {
  const [params] = useSearchParams();
  const devData = useDevDataState();
  return devData ? params.get("dialog") : null;
};
