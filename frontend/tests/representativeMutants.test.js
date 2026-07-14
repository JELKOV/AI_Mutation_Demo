import { describe, expect, it } from "vitest";

import {
  evaluateRepresentativeComparison,
  REPRESENTATIVE_CASES,
} from "../src/demo/representativeMutants.js";


const SCENARIO_CASES = Object.entries(REPRESENTATIVE_CASES);

describe("representative mutant presentation cases", () => {
  it.each(SCENARIO_CASES)(
    "%s same-result case does not distinguish the mutant",
    (scenarioKey, cases) => {
      const result = evaluateRepresentativeComparison(scenarioKey, cases.same.input);

      expect(result.normal).toBe(cases.same.expectedNormal);
      expect(result.mutant).toBe(cases.same.expectedMutant);
      expect(result.differs).toBe(false);
    },
  );

  it.each(SCENARIO_CASES)(
    "%s different-result case distinguishes the mutant",
    (scenarioKey, cases) => {
      const result = evaluateRepresentativeComparison(scenarioKey, cases.different.input);

      expect(result.normal).toBe(cases.different.expectedNormal);
      expect(result.mutant).toBe(cases.different.expectedMutant);
      expect(result.differs).toBe(true);
    },
  );
});
