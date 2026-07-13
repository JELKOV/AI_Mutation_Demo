import shared from "./stryker.shared.config.mjs";

export default {
  ...shared,
  testFiles: ["tests/shipping.basic.test.js"],
  htmlReporter: { fileName: "public/reports/stryker-basic.html" },
  jsonReporter: { fileName: "public/reports/stryker-basic.json" },
};
