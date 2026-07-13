/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
  mutate: ["apps/service/src/shared/mutation-demo/admarket-policy.ts"],
  testRunner: "vitest",
  coverageAnalysis: "perTest",
  vitest: {
    configFile: "vitest.config.ts",
    related: true,
  },
  disableBail: true,
  reporters: ["clear-text", "progress", "html", "json"],
  htmlReporter: {
    fileName: "reports/mutation.html",
  },
  jsonReporter: {
    fileName: "reports/mutation.json",
  },
  thresholds: {
    high: 90,
    low: 70,
    break: 100,
  },
};
