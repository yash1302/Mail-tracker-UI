import { useSearchParams } from "react-router-dom";
import { DEMO_FOLLOWUPS } from "../data/demoData.js";
import { worstFollowups, oneFollowup, hugeFollowups } from "../data/followupFixtures.js";

// Built once, and only in dev: a production build replaces the condition with
// false and drops the fixture module.
const FIXTURES = import.meta.env.DEV
  ? { worst: worstFollowups(), empty: [], one: oneFollowup(), huge: hugeFollowups() }
  : null;

// Demo-mode follow-ups. In dev, ?data=worst|empty|one|huge swaps the fixture
// (driven by DataToggle). Production always gets the regular demo data.
export const useDemoFollowups = () => {
  const [params] = useSearchParams();
  return FIXTURES?.[params.get("data")] ?? DEMO_FOLLOWUPS;
};
