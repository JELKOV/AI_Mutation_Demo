export default {
  testRunner: "vitest",
  vitest: {
    configFile: "vite.config.js",
    related: true,
  },
  mutate: ["src/domain/admarketPolicy.js"],
  testFiles: [
    "tests/admarketPolicy.test.js",
    "tests/representativeMutants.test.js",
  ],
  reporters: ["clear-text", "progress", "html", "json"],
  htmlReporter: {
    fileName: "public/reports/stryker-admarket.html",
  },
  jsonReporter: {
    fileName: "public/reports/stryker-admarket.json",
  },
  concurrency: 2,
  disableBail: true,
  cleanTempDir: "always",
  thresholds: {
    high: 100,
    low: 100,
    break: 100,
  },
};
