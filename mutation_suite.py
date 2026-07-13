"""Load and validate the focused mutation-demo suite manifest."""

from __future__ import annotations

import tomllib
from collections.abc import Mapping
from dataclasses import dataclass
from pathlib import Path
from typing import cast


class ManifestError(ValueError):
    """Raised when the mutation-suite manifest is internally inconsistent."""


@dataclass(frozen=True)
class MutationStage:
    """One cumulative test-suite stage in the demo."""

    id: int
    key: str
    label: str
    test_files: tuple[str, ...]
    expected_killed: int


@dataclass(frozen=True)
class MutationScenario:
    """One focused business-risk mutation and its expected detection stage."""

    key: str
    label: str
    operator: str
    occurrence: int
    description: str
    killed_from_stage: int

    def should_be_killed_at(self, stage_id: int) -> bool:
        return stage_id >= self.killed_from_stage


@dataclass(frozen=True)
class MutationSuite:
    """Validated, immutable view of ``mutation_demo.toml``."""

    root_dir: Path
    module_path: str
    timeout_seconds: int
    default_stage: int
    hardened_stage: int
    stages: tuple[MutationStage, ...]
    scenarios: tuple[MutationScenario, ...]

    @property
    def module_file(self) -> Path:
        return self.root_dir / self.module_path

    def stage(self, stage_id: int) -> MutationStage:
        try:
            return next(stage for stage in self.stages if stage.id == stage_id)
        except StopIteration as error:
            available = ", ".join(str(stage.id) for stage in self.stages)
            raise ManifestError(
                f"Unknown stage {stage_id}; available stages: {available}."
            ) from error


def _as_table(value: object, context: str) -> Mapping[str, object]:
    if not isinstance(value, dict):
        raise ManifestError(f"{context} must be a table.")
    return cast(dict[str, object], value)


def _require_value(table: Mapping[str, object], key: str, context: str) -> object:
    try:
        return table[key]
    except KeyError as error:
        raise ManifestError(f"Missing {context}.{key}.") from error


def _require_int(table: Mapping[str, object], key: str, context: str) -> int:
    value = _require_value(table, key, context)
    if not isinstance(value, int) or isinstance(value, bool):
        raise ManifestError(
            f"{context}.{key} must be int, got {type(value).__name__}."
        )
    return value


def _require_str(table: Mapping[str, object], key: str, context: str) -> str:
    value = _require_value(table, key, context)
    if not isinstance(value, str):
        raise ManifestError(
            f"{context}.{key} must be str, got {type(value).__name__}."
        )
    return value


def _require_list(table: Mapping[str, object], key: str, context: str) -> list[object]:
    value = _require_value(table, key, context)
    if not isinstance(value, list):
        raise ManifestError(
            f"{context}.{key} must be list, got {type(value).__name__}."
        )
    return cast(list[object], value)


def _parse_stage(raw_stage: object, index: int) -> MutationStage:
    context = f"mutation.stages[{index}]"
    stage = _as_table(raw_stage, context)

    raw_test_files = _require_list(stage, "test_files", context)
    if not raw_test_files or not all(
        isinstance(path, str) and path for path in raw_test_files
    ):
        raise ManifestError(f"{context}.test_files must contain non-empty path strings.")
    test_files = tuple(cast(str, path) for path in raw_test_files)

    return MutationStage(
        id=_require_int(stage, "id", context),
        key=_require_str(stage, "key", context),
        label=_require_str(stage, "label", context),
        test_files=test_files,
        expected_killed=_require_int(stage, "expected_killed", context),
    )


def _parse_scenario(raw_scenario: object, index: int) -> MutationScenario:
    context = f"mutation.scenarios[{index}]"
    scenario = _as_table(raw_scenario, context)

    return MutationScenario(
        key=_require_str(scenario, "key", context),
        label=_require_str(scenario, "label", context),
        operator=_require_str(scenario, "operator", context),
        occurrence=_require_int(scenario, "occurrence", context),
        description=_require_str(scenario, "description", context),
        killed_from_stage=_require_int(scenario, "killed_from_stage", context),
    )


def _validate_project_file(root_dir: Path, relative_path: str, context: str) -> None:
    project_root = root_dir.resolve()
    candidate = (root_dir / relative_path).resolve()
    if not candidate.is_relative_to(project_root):
        raise ManifestError(f"{context} must stay inside the project root: {relative_path}.")
    if not candidate.is_file():
        raise ManifestError(f"{context} does not exist: {relative_path}.")


def _validate_suite(suite: MutationSuite) -> None:
    if not suite.stages:
        raise ManifestError("mutation.stages must define at least one stage.")
    if not suite.scenarios:
        raise ManifestError("mutation.scenarios must define at least one scenario.")
    if suite.timeout_seconds <= 0:
        raise ManifestError("mutation.timeout_seconds must be positive.")

    stage_ids = [stage.id for stage in suite.stages]
    expected_ids = list(range(1, len(suite.stages) + 1))
    if stage_ids != expected_ids:
        raise ManifestError(f"Stage ids must be contiguous and ordered: {expected_ids}.")
    if len({stage.key for stage in suite.stages}) != len(suite.stages):
        raise ManifestError("Stage keys must be unique.")
    if suite.default_stage != stage_ids[0]:
        raise ManifestError("mutation.default_stage must identify the first stage.")
    if suite.hardened_stage != stage_ids[-1]:
        raise ManifestError("mutation.hardened_stage must identify the final stage.")

    previous_files: tuple[str, ...] = ()
    for stage in suite.stages:
        if stage.expected_killed < 0:
            raise ManifestError(f"Stage {stage.id} expected_killed cannot be negative.")
        if stage.test_files[: len(previous_files)] != previous_files:
            raise ManifestError(f"Stage {stage.id} must retain all files from the previous stage.")
        if len(stage.test_files) != len(previous_files) + 1:
            raise ManifestError(f"Stage {stage.id} must add exactly one test file.")
        if len(set(stage.test_files)) != len(stage.test_files):
            raise ManifestError(f"Stage {stage.id} contains duplicate test files.")
        for test_file in stage.test_files:
            _validate_project_file(
                suite.root_dir,
                test_file,
                f"mutation.stages[{stage.id}].test_files",
            )
        previous_files = stage.test_files

    scenario_keys = [scenario.key for scenario in suite.scenarios]
    if len(set(scenario_keys)) != len(scenario_keys):
        raise ManifestError("Scenario keys must be unique.")
    for scenario in suite.scenarios:
        if scenario.occurrence < 0:
            raise ManifestError(f"Scenario {scenario.key} occurrence cannot be negative.")
        if scenario.killed_from_stage not in stage_ids:
            raise ManifestError(
                f"Scenario {scenario.key} killed_from_stage must reference a stage id."
            )

    for stage in suite.stages:
        derived_killed = sum(
            scenario.should_be_killed_at(stage.id) for scenario in suite.scenarios
        )
        if stage.expected_killed != derived_killed:
            message = (
                f"Stage {stage.id} expects {stage.expected_killed} killed mutants, but"
                + f" scenario detection metadata derives {derived_killed}."
            )
            raise ManifestError(message)

    final_stage = suite.stage(suite.hardened_stage)
    if final_stage.expected_killed != len(suite.scenarios):
        raise ManifestError("The hardened stage must kill every focused mutation scenario.")

    _validate_project_file(suite.root_dir, suite.module_path, "mutation.module_path")


def load_mutation_suite(config_path: Path) -> MutationSuite:
    """Parse and validate a focused mutation-suite TOML manifest."""

    with config_path.open("rb") as config_file:
        document = cast(dict[str, object], tomllib.load(config_file))

    raw_mutation = document.get("mutation")
    if raw_mutation is None:
        raise ManifestError("mutation_demo.toml must contain a [mutation] table.")
    mutation = _as_table(raw_mutation, "mutation")

    raw_stages = _require_list(mutation, "stages", "mutation")
    raw_scenarios = _require_list(mutation, "scenarios", "mutation")
    suite = MutationSuite(
        root_dir=config_path.resolve().parent,
        module_path=_require_str(mutation, "module_path", "mutation"),
        timeout_seconds=_require_int(mutation, "timeout_seconds", "mutation"),
        default_stage=_require_int(mutation, "default_stage", "mutation"),
        hardened_stage=_require_int(mutation, "hardened_stage", "mutation"),
        stages=tuple(_parse_stage(stage, index) for index, stage in enumerate(raw_stages)),
        scenarios=tuple(
            _parse_scenario(scenario, index)
            for index, scenario in enumerate(raw_scenarios)
        ),
    )
    _validate_suite(suite)
    return suite
