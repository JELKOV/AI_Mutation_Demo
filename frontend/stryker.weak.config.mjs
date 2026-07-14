import qualityGateConfig from "./stryker.config.mjs";


// This is a separate teaching run against the same production policy file.
// Restricting the suite to representative cases intentionally leaves contract
// branches unspecified, so the report must contain real Survived mutants.
export default {
  ...qualityGateConfig,
  testFiles: ["tests/representativeMutants.test.js"],
  htmlReporter: {
    fileName: "public/reports/stryker-admarket-weak.html",
  },
  jsonReporter: {
    fileName: "public/reports/stryker-admarket-weak.json",
  },
  thresholds: {
    high: 100,
    low: 100,
    break: 0,
  },
};
