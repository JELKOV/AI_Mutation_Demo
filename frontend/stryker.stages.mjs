import shared from "./stryker.shared.config.mjs";


const STAGE_INPUTS = [
  {
    key: "representative",
    label: "Representative examples",
    addedTestFile: "tests/shipping.stage1.representative.test.js",
  },
  {
    key: "boundary",
    label: "Exact boundary",
    addedTestFile: "tests/shipping.stage2.boundary.test.js",
  },
  {
    key: "priority",
    label: "Priority OR combinations",
    addedTestFile: "tests/shipping.stage3.priority.test.js",
  },
  {
    key: "confirmation",
    label: "Confirmation AND combinations",
    addedTestFile: "tests/shipping.stage4.confirmation.test.js",
  },
  {
    key: "validation",
    label: "Invalid-input validation",
    addedTestFile: "tests/shipping.stage5.validation.test.js",
  },
];

export const STAGE_DEFINITIONS = Object.freeze(
  STAGE_INPUTS.map((input, index, inputs) => {
    const stage = index + 1;
    return Object.freeze({
      stage,
      id: `stage${stage}`,
      ...input,
      testFiles: Object.freeze(inputs.slice(0, stage).map(({ addedTestFile }) => addedTestFile)),
      expected: Object.freeze({
        active: 5,
        killed: stage,
        survived: Math.max(4 - stage, 0),
        noCoverage: stage < 5 ? 1 : 0,
        score: stage * 20,
      }),
    });
  }),
);

export const STAGE_TEST_FILES = Object.freeze(
  STAGE_DEFINITIONS.map(({ addedTestFile }) => addedTestFile),
);

export const getStageDefinition = (stage) => {
  if (!Number.isInteger(stage) || stage < 1 || stage > STAGE_DEFINITIONS.length) {
    throw new RangeError(`Stage must be between 1 and ${STAGE_DEFINITIONS.length}.`);
  }

  return STAGE_DEFINITIONS[stage - 1];
};

export const validateStageDefinitions = () => {
  for (const [index, definition] of STAGE_DEFINITIONS.entries()) {
    const expectedStage = index + 1;
    if (definition.stage !== expectedStage || definition.id !== `stage${expectedStage}`) {
      throw new Error(`Stage metadata is not contiguous at index ${index}.`);
    }
    if (definition.testFiles.length !== expectedStage) {
      throw new Error(`${definition.id} must contain ${expectedStage} cumulative test files.`);
    }
    if (definition.testFiles.at(-1) !== definition.addedTestFile) {
      throw new Error(`${definition.id} must end with its newly added test file.`);
    }
    if (definition.expected.score !== expectedStage * 20) {
      throw new Error(`${definition.id} must advance the expected score by 20 points.`);
    }
    const scoredMutants = definition.expected.killed
      + definition.expected.survived
      + definition.expected.noCoverage;
    if (scoredMutants !== definition.expected.active) {
      throw new Error(`${definition.id} expected mutant counts do not add up.`);
    }
  }

  return true;
};

validateStageDefinitions();

export const createStageConfig = (
  stage,
  { reportName = `stage${stage}`, breakThreshold = null } = {},
) => {
  const definition = getStageDefinition(stage);

  return {
    ...shared,
    testFiles: definition.testFiles,
    htmlReporter: { fileName: `public/reports/stryker-${reportName}.html` },
    jsonReporter: { fileName: `public/reports/stryker-${reportName}.json` },
    thresholds: {
      ...shared.thresholds,
      break: breakThreshold,
    },
  };
};
