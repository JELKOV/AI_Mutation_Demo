from __future__ import annotations

import argparse
import json
import math
import tomllib
from dataclasses import dataclass
from pathlib import Path
from typing import cast


ROOT_DIR = Path(__file__).resolve().parents[1]
DEFAULT_MANIFEST_PATH = ROOT_DIR / "mutation_demo.toml"
DEFAULT_REPORTS_DIR = ROOT_DIR / "frontend" / "public" / "reports"

SELECTED_MUTANT_STATUSES = ("Killed", "Survived", "NoCoverage", "Timeout")
EXPECTED_SELECTED_MUTANTS = 5
EXPECTED_IGNORED_MUTANTS = 32


class VerificationError(ValueError):
    """Raised when a manifest or report does not satisfy the demo contract."""


@dataclass(frozen=True)
class StageManifest:
    id: int
    key: str
    label: str
    test_files: tuple[str, ...]
    expected_killed: int


@dataclass(frozen=True)
class DemoManifest:
    module_path: str
    default_stage: int
    hardened_stage: int
    stages: tuple[StageManifest, ...]
    scenario_killed_stages: tuple[int, ...]


@dataclass(frozen=True)
class MutantCounts:
    killed: int = 0
    survived: int = 0
    no_coverage: int = 0
    timeout: int = 0
    ignored: int = 0
    unknown: tuple[tuple[str, int], ...] = ()

    @property
    def selected_total(self) -> int:
        return self.killed + self.survived + self.no_coverage + self.timeout

    @property
    def mutation_score(self) -> float:
        if self.selected_total == 0:
            return 0.0
        detected = self.killed + self.timeout
        return detected * 100 / self.selected_total


@dataclass(frozen=True)
class CheckResult:
    name: str
    passed: bool
    message: str


def _object_map(value: object, context: str) -> dict[str, object]:
    if not isinstance(value, dict):
        raise VerificationError(f"{context} must be a table/object")
    return cast(dict[str, object], value)


def _object_list(value: object, context: str) -> list[object]:
    if not isinstance(value, list):
        raise VerificationError(f"{context} must be an array")
    return cast(list[object], value)


def _required_int(table: dict[str, object], key: str, context: str) -> int:
    value = table.get(key)
    if isinstance(value, bool) or not isinstance(value, int):
        raise VerificationError(f"{context}.{key} must be an integer")
    return value


def _required_string(table: dict[str, object], key: str, context: str) -> str:
    value = table.get(key)
    if not isinstance(value, str) or not value.strip():
        raise VerificationError(f"{context}.{key} must be a non-empty string")
    return value


def _required_string_list(table: dict[str, object], key: str, context: str) -> tuple[str, ...]:
    values = _object_list(table.get(key), f"{context}.{key}")
    result: list[str] = []
    for index, value in enumerate(values):
        if not isinstance(value, str) or not value.strip():
            raise VerificationError(f"{context}.{key}[{index}] must be a non-empty string")
        result.append(value)
    return tuple(result)


def load_manifest(path: Path) -> DemoManifest:
    try:
        payload = tomllib.loads(path.read_text(encoding="utf-8"))
    except (OSError, tomllib.TOMLDecodeError) as exc:
        raise VerificationError(f"cannot read manifest {path}: {exc}") from exc

    mutation = _object_map(payload.get("mutation"), "[mutation]")
    module_path = _required_string(mutation, "module_path", "[mutation]")
    default_stage = _required_int(mutation, "default_stage", "[mutation]")
    hardened_stage = _required_int(mutation, "hardened_stage", "[mutation]")

    stage_values = _object_list(mutation.get("stages"), "[[mutation.stages]]")
    if len(stage_values) != 5:
        raise VerificationError("manifest must define exactly five mutation stages")

    stages: list[StageManifest] = []
    previous_test_files: tuple[str, ...] = ()
    for expected_id, stage_value in enumerate(stage_values, start=1):
        context = f"mutation.stages[{expected_id}]"
        stage_table = _object_map(stage_value, context)
        stage_id = _required_int(stage_table, "id", context)
        if stage_id != expected_id:
            raise VerificationError(
                f"{context}.id must be {expected_id}, got {stage_id}"
            )

        test_files = _required_string_list(stage_table, "test_files", context)
        expected_files = len(previous_test_files) + 1
        if len(test_files) != expected_files or test_files[: len(previous_test_files)] != previous_test_files:
            raise VerificationError(
                f"{context}.test_files must retain prior tests and add exactly one file"
            )
        if len(set(test_files)) != len(test_files):
            raise VerificationError(f"{context}.test_files must not contain duplicates")

        expected_killed = _required_int(stage_table, "expected_killed", context)
        if expected_killed != stage_id - 1:
            raise VerificationError(
                f"{context}.expected_killed must be {stage_id - 1}, got {expected_killed}"
            )

        stages.append(
            StageManifest(
                id=stage_id,
                key=_required_string(stage_table, "key", context),
                label=_required_string(stage_table, "label", context),
                test_files=test_files,
                expected_killed=expected_killed,
            )
        )
        previous_test_files = test_files

    if default_stage != 1 or hardened_stage != 5:
        raise VerificationError("default_stage must be 1 and hardened_stage must be 5")

    scenario_values = _object_list(mutation.get("scenarios"), "[[mutation.scenarios]]")
    if len(scenario_values) != 4:
        raise VerificationError("manifest must define exactly four focused Python scenarios")

    scenario_keys: list[str] = []
    scenario_killed_stages: list[int] = []
    for index, scenario_value in enumerate(scenario_values, start=1):
        context = f"mutation.scenarios[{index}]"
        scenario = _object_map(scenario_value, context)
        scenario_keys.append(_required_string(scenario, "key", context))
        scenario_killed_stages.append(_required_int(scenario, "killed_from_stage", context))

    if len(set(scenario_keys)) != len(scenario_keys):
        raise VerificationError("mutation scenario keys must be unique")
    if scenario_killed_stages != [2, 3, 4, 5]:
        raise VerificationError("focused Python scenarios must be killed from stages 2, 3, 4, and 5")

    return DemoManifest(
        module_path=module_path,
        default_stage=default_stage,
        hardened_stage=hardened_stage,
        stages=tuple(stages),
        scenario_killed_stages=tuple(scenario_killed_stages),
    )


def missing_manifest_paths(manifest: DemoManifest, repo_root: Path) -> tuple[str, ...]:
    referenced_paths = {manifest.module_path}
    for stage in manifest.stages:
        referenced_paths.update(stage.test_files)

    return tuple(
        relative_path
        for relative_path in sorted(referenced_paths)
        if not (repo_root / relative_path).is_file()
    )


def count_report_payload(payload: object) -> MutantCounts:
    report = _object_map(payload, "report")
    files = _object_map(report.get("files"), "report.files")

    counts = {status: 0 for status in SELECTED_MUTANT_STATUSES}
    ignored = 0
    unknown: dict[str, int] = {}

    for file_name, file_value in files.items():
        file_entry = _object_map(file_value, f"report.files[{file_name!r}]")
        mutants = _object_list(file_entry.get("mutants"), f"report.files[{file_name!r}].mutants")
        for index, mutant_value in enumerate(mutants):
            mutant = _object_map(mutant_value, f"{file_name}.mutants[{index}]")
            status = mutant.get("status")
            if not isinstance(status, str) or not status:
                raise VerificationError(f"{file_name}.mutants[{index}].status must be a string")
            if status in counts:
                counts[status] += 1
            elif status == "Ignored":
                ignored += 1
            else:
                unknown[status] = unknown.get(status, 0) + 1

    return MutantCounts(
        killed=counts["Killed"],
        survived=counts["Survived"],
        no_coverage=counts["NoCoverage"],
        timeout=counts["Timeout"],
        ignored=ignored,
        unknown=tuple(sorted(unknown.items())),
    )


def load_report(path: Path) -> MutantCounts:
    try:
        payload = cast(object, json.loads(path.read_text(encoding="utf-8")))
    except (OSError, json.JSONDecodeError) as exc:
        raise VerificationError(f"cannot read report {path}: {exc}") from exc
    return count_report_payload(payload)


def validate_stage_report(stage_id: int, counts: MutantCounts) -> tuple[str, ...]:
    expected_killed = stage_id
    expected_total = EXPECTED_SELECTED_MUTANTS
    expected_no_coverage = 1 if stage_id < 5 else 0
    expected_score = 20.0 * stage_id
    findings: list[str] = []

    if counts.unknown:
        statuses = ", ".join(f"{status}={count}" for status, count in counts.unknown)
        findings.append(f"unsupported mutant statuses: {statuses}")
    if counts.killed != expected_killed:
        findings.append(f"killed expected {expected_killed}, got {counts.killed}")
    if counts.selected_total != expected_total:
        findings.append(f"selected total expected {expected_total}, got {counts.selected_total}")
    if counts.ignored != EXPECTED_IGNORED_MUTANTS:
        findings.append(
            f"ignored expected {EXPECTED_IGNORED_MUTANTS}, got {counts.ignored}"
        )
    if counts.no_coverage != expected_no_coverage:
        findings.append(
            f"NoCoverage expected {expected_no_coverage}, got {counts.no_coverage}"
        )
    if not math.isclose(counts.mutation_score, expected_score):
        findings.append(
            f"mutation score expected {expected_score:.0f}%, got {counts.mutation_score:.0f}%"
        )
    return tuple(findings)


def _counts_summary(counts: MutantCounts) -> str:
    return (
        f"killed={counts.killed}, survived={counts.survived}, "
        f"NoCoverage={counts.no_coverage}, timeout={counts.timeout}, "
        f"selected={counts.selected_total}, ignored={counts.ignored}, "
        f"score={counts.mutation_score:.0f}%"
    )


def verify_demo(manifest_path: Path, reports_dir: Path) -> list[CheckResult]:
    try:
        manifest = load_manifest(manifest_path)
    except VerificationError as exc:
        return [CheckResult("manifest", False, str(exc))]

    results: list[CheckResult] = []
    missing_paths = missing_manifest_paths(manifest, manifest_path.resolve().parent)
    if missing_paths:
        results.append(
            CheckResult(
                "manifest",
                False,
                f"referenced files are missing: {', '.join(missing_paths)}",
            )
        )
    else:
        results.append(
            CheckResult(
                "manifest",
                True,
                "five cumulative stages and four focused Python scenarios are valid",
            )
        )

    for stage in manifest.stages:
        report_path = reports_dir / f"stryker-stage{stage.id}.json"
        try:
            counts = load_report(report_path)
        except VerificationError as exc:
            results.append(CheckResult(f"stage{stage.id}", False, str(exc)))
            continue

        findings = validate_stage_report(stage.id, counts)
        summary = _counts_summary(counts)
        message = summary if not findings else f"{summary}; {'; '.join(findings)}"
        results.append(CheckResult(f"stage{stage.id}", not findings, message))

    return results


def format_results(results: list[CheckResult], *, strict: bool) -> str:
    lines = ["Demo verification results:"]
    for result in results:
        status = "PASS" if result.passed else ("FAIL" if strict else "REVIEW")
        lines.append(f"[{status}] {result.name}: {result.message}")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate the five-stage mutation demo manifest and Stryker reports."
    )
    _ = parser.add_argument("--manifest", type=Path, default=DEFAULT_MANIFEST_PATH)
    _ = parser.add_argument("--reports-dir", type=Path, default=DEFAULT_REPORTS_DIR)
    _ = parser.add_argument(
        "--strict",
        action="store_true",
        help="Return exit code 1 for missing or mismatched artifacts.",
    )
    args = parser.parse_args(argv)

    manifest_path = cast(Path, args.manifest)
    reports_dir = cast(Path, args.reports_dir)
    strict = cast(bool, args.strict)
    results = verify_demo(manifest_path, reports_dir)
    print(format_results(results, strict=strict))
    return 1 if strict and any(not result.passed for result in results) else 0


if __name__ == "__main__":
    raise SystemExit(main())
