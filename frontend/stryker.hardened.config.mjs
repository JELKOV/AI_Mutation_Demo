import shared from "./stryker.shared.config.mjs";

export default {
  ...shared,
  testFiles: ["tests/shipping.basic.test.js", "tests/shipping.risk.test.js"],
  htmlReporter: { fileName: "public/reports/stryker-hardened.html" },
  jsonReporter: { fileName: "public/reports/stryker-hardened.json" },
};
