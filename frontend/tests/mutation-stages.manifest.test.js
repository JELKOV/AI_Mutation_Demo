import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  STAGE_DEFINITIONS,
  STAGE_TEST_FILES,
  validateStageDefinitions,
} from "../stryker.stages.mjs";


describe("mutation-stage manifest", () => {
  it("defines five valid cumulative stages", () => {
    expect(validateStageDefinitions()).toBe(true);
    expect(STAGE_DEFINITIONS).toHaveLength(5);
  });

  it.each(STAGE_DEFINITIONS)(
    "$id accumulates its test files and expects $expected.score%",
    (definition) => {
      expect(definition.testFiles).toEqual(STAGE_TEST_FILES.slice(0, definition.stage));
      expect(definition.expected.score).toBe(definition.stage * 20);
      expect(definition.expected.killed).toBe(definition.stage);
    },
  );

  it.each(STAGE_DEFINITIONS)("$id references an existing added test file", (definition) => {
    const testFileUrl = new URL(`../${definition.addedTestFile}`, import.meta.url);
    expect(existsSync(testFileUrl)).toBe(true);
  });
});
