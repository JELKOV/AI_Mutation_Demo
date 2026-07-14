import qualityGateConfig from "./stryker.config.mjs";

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
