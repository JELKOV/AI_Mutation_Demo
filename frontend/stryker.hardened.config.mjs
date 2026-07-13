import { createStageConfig } from "./stryker.stages.mjs";

export default createStageConfig(5, { reportName: "hardened" });
