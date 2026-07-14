"""Validate the browser-facing AdMarket mutation reports."""

from __future__ import annotations

import argparse
import json
from collections import Counter
from pathlib import Path
from typing import Any


ROOT_DIR = Path(__file__).resolve().parents[1]
DEFAULT_STRYKER_REPORT = (
    ROOT_DIR / "frontend" / "public" / "reports" / "stryker-admarket.json"
)
DEFAULT_STRYKER_WEAK_REPORT = (
    ROOT_DIR / "frontend" / "public" / "reports" / "stryker-admarket-weak.json"
)
DEFAULT_MUTMUT_REPORT = (
    ROOT_DIR / "frontend" / "public" / "reports" / "mutmut-admarket.json"
)


class ReportError(ValueError):
    """Raised when a report cannot be used as actual presentation evidence."""


def _read_json(path: Path) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as error:
        raise ReportError(f"report is missing: {path}") from error
    except json.JSONDecodeError as error:
        raise ReportError(f"report is not valid JSON: {path}: {error}") from error


def _require_mapping(value: Any, context: str) -> dict[str, Any]:
    if not isinstance(value, dict):
        raise ReportError(f"{context} must be a JSON object")
    return value


def _require_count(value: Any, field: str) -> int:
    if isinstance(value, bool) or not isinstance(value, int) or value < 0:
        raise ReportError(f"Mutmut field '{field}' must be a non-negative integer")
    return value


def _read_stryker_mutants(path: Path, report_name: str) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    report = _require_mapping(_read_json(path), "StrykerJS report")
    files = _require_mapping(report.get("files"), "StrykerJS report.files")

    mutants: list[dict[str, Any]] = []
    for file_name, file_report_value in files.items():
        file_report = _require_mapping(file_report_value, f"StrykerJS file '{file_name}'")
        file_mutants = file_report.get("mutants")
        if not isinstance(file_mutants, list):
            raise ReportError(f"StrykerJS file '{file_name}'.mutants must be an array")
        for index, mutant_value in enumerate(file_mutants):
            mutants.append(
                _require_mapping(mutant_value, f"StrykerJS mutant '{file_name}'[{index}]")
            )

    if not mutants:
        raise ReportError(f"{report_name} contains no mutants")

    return report, mutants


def _count_stryker_statuses(mutants: list[dict[str, Any]]) -> Counter[str]:
    statuses: Counter[str] = Counter()
    for mutant in mutants:
        status = mutant.get("status")
        if not isinstance(status, str) or not status:
            raise ReportError("Every StrykerJS mutant must have a non-empty status")
        statuses[status] += 1

    return statuses


def validate_stryker(path: Path) -> Counter[str]:
    _, mutants = _read_stryker_mutants(path, "StrykerJS quality report")
    statuses = _count_stryker_statuses(mutants)

    if statuses["Killed"] < 1:
        raise ReportError("StrykerJS report contains no killed mutants")

    unresolved = {
        status: count
        for status, count in statuses.items()
        if status not in {"Killed", "Ignored"} and count > 0
    }
    if unresolved:
        details = ", ".join(f"{status}={count}" for status, count in sorted(unresolved.items()))
        raise ReportError(f"StrykerJS report has unresolved mutants: {details}")

    return statuses


def validate_stryker_weak(path: Path) -> Counter[str]:
    report, mutants = _read_stryker_mutants(path, "StrykerJS weak-suite report")
    statuses = _count_stryker_statuses(mutants)

    config = _require_mapping(report.get("config"), "StrykerJS weak-suite report.config")
    if config.get("testFiles") != ["tests/representativeMutants.test.js"]:
        raise ReportError(
            "StrykerJS weak-suite report must use only representativeMutants.test.js"
        )

    if statuses["Killed"] < 1 or statuses["Survived"] < 1:
        raise ReportError(
            "StrykerJS weak-suite report must contain both Killed and Survived mutants"
        )

    unexpected = {
        status: count
        for status, count in statuses.items()
        if status not in {"Killed", "Survived", "Ignored"} and count > 0
    }
    if unexpected:
        details = ", ".join(
            f"{status}={count}" for status, count in sorted(unexpected.items())
        )
        raise ReportError(f"StrykerJS weak-suite report has unexpected statuses: {details}")

    survivor_replacements = Counter(
        mutant.get("replacement")
        for mutant in mutants
        if mutant.get("status") == "Survived"
    )
    if survivor_replacements != Counter({"true": 2, "false": 1}):
        raise ReportError(
            "StrykerJS weak-suite survivors changed; expected two 'true' and one 'false'"
        )

    return statuses


def validate_mutmut(path: Path) -> dict[str, int]:
    raw_report = _require_mapping(_read_json(path), "Mutmut report")
    fields = (
        "total",
        "killed",
        "survived",
        "no_tests",
        "skipped",
        "suspicious",
        "timeout",
        "segfault",
        "check_was_interrupted_by_user",
    )
    report = {field: _require_count(raw_report.get(field), field) for field in fields}

    if report["total"] < 1:
        raise ReportError("Mutmut report contains no mutants")

    unresolved_fields = fields[2:]
    unresolved = {field: report[field] for field in unresolved_fields if report[field] > 0}
    if unresolved:
        details = ", ".join(f"{field}={count}" for field, count in unresolved.items())
        raise ReportError(f"Mutmut report has unresolved mutants: {details}")

    if report["killed"] != report["total"]:
        raise ReportError(
            "Mutmut killed count does not match total: "
            f"killed={report['killed']}, total={report['total']}"
        )

    return report


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Validate the StrykerJS and Mutmut reports consumed by the AdMarket UI."
    )
    parser.add_argument("--stryker", type=Path, default=DEFAULT_STRYKER_REPORT)
    parser.add_argument(
        "--stryker-weak",
        type=Path,
        default=DEFAULT_STRYKER_WEAK_REPORT,
    )
    parser.add_argument("--mutmut", type=Path, default=DEFAULT_MUTMUT_REPORT)
    parser.add_argument(
        "--allow-missing",
        action="store_true",
        help="Report missing files as REVIEW without failing; malformed or unresolved reports still fail.",
    )
    return parser


def main() -> int:
    args = build_parser().parse_args()
    missing = [
        path
        for path in (args.stryker, args.stryker_weak, args.mutmut)
        if not path.is_file()
    ]
    if missing and args.allow_missing:
        for path in missing:
            print(f"[REVIEW] Missing report: {path}")
        print("[REVIEW] The UI will show missing data; do not use it as quality evidence.")
        return 0


    failures: list[str] = []
    try:
        stryker = validate_stryker(args.stryker)
        status_text = ", ".join(f"{key}={value}" for key, value in sorted(stryker.items()))
        print(f"[PASS] StrykerJS actual report: {status_text}")
    except ReportError as error:
        failures.append(str(error))

    try:
        stryker_weak = validate_stryker_weak(args.stryker_weak)
        status_text = ", ".join(
            f"{key}={value}" for key, value in sorted(stryker_weak.items())
        )
        print(f"[PASS] StrykerJS intentional weak-suite report: {status_text}")
    except ReportError as error:
        failures.append(str(error))

    try:
        mutmut = validate_mutmut(args.mutmut)
        print(
            "[PASS] Mutmut actual report: "
            f"killed={mutmut['killed']}/{mutmut['total']}, unresolved=0"
        )
    except ReportError as error:
        failures.append(str(error))

    if failures:
        for failure in failures:
            print(f"[FAIL] {failure}")
        return 1

    print("[PASS] Quality-gate reports and intentional weak-suite evidence are valid.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
