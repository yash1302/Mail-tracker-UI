import { DEMO_FOLLOWUPS } from "../data/demoData.js";
import { useFixture } from "./useFixture.js";

// Demo-mode follow-ups; ?data=… swaps the fixture in dev (see useFixture).
export const useDemoFollowups = () => useFixture("followups", DEMO_FOLLOWUPS);
