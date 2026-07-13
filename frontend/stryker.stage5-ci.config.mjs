import { createStageConfig } from "./stryker.stages.mjs";

export default createStageConfig(5, {
  reportName: "stage5-ci",
  breakThreshold: 100,
});
