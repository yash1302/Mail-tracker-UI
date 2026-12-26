import { useSearchParams } from "react-router-dom";
import { DATA_STATES } from "./composeFixtures.js";

// Dev-only: the /break-ui fixture chosen with ?data=<state>, or null for demo data.
export const useDevDataState = () => {
  const [params] = useSearchParams();
  if (!import.meta.env.DEV) return null;
  const value = params.get("data");
  return DATA_STATES.some(([key]) => key === value) && value !== "demo" ? value : null;
};
