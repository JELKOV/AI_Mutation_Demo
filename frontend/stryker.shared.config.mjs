export default {
  testRunner: "vitest",
  vitest: {
    configFile: "vite.config.js",
    related: true,
  },
  mutate: ["src/domain/shipping.js"],
  reporters: ["clear-text", "progress", "html", "json"],
  concurrency: 2,
  disableBail: true,
  cleanTempDir: "always",
  thresholds: {
    high: 100,
    low: 80,
    break: null,
  },
};
