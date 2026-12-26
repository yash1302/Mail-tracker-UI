import { useSearchParams } from "react-router-dom";
import { buildFixtures } from "../data/worstFixtures.js";

// Built once, and only in dev: a production build replaces the condition with
// false and drops the fixture modules.
const FIXTURES = import.meta.env.DEV ? buildFixtures() : null;

// Demo-mode data for `name`. In dev, ?data=worst|empty|one|huge swaps in a
// fixture (driven by DataToggle). Production always gets `fallback`.
// Fixtures are built once, so the returned value is stable across renders.
export const useFixture = (name, fallback) => {
  const [params] = useSearchParams();
  return FIXTURES?.[params.get("data")]?.[name] ?? fallback;
};
