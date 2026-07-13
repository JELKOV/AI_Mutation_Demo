from __future__ import annotations

import json
from pathlib import Path
from textwrap import dedent

import pytest

from scripts.verify_demo import (
    MutantCounts,
    VerificationError,
    count_report_payload,
    load_manifest,
    main,
    missing_manifest_paths,
    validate_stage_report,
)


def _write_manifest(root: Path) -> Path:
    test_files = [f"tests/test_stage_{stage}.py" for stage in range(1, 6)]
    for relative_path in ["src/shipping.py", *test_files]:
        path = root / relative_path
        path.parent.mkdir(parents=True, exist_ok=True)
        _ = path.write_text("# test fixture\n", encoding="utf-8")

    manifest_path = root / "mutation_demo.toml"
    _ = manifest_path.write_text(
        dedent(
            """
            [mutation]
            module_path = "src/shipping.py"
            default_stage = 1
            hardened_stage = 5

            [[mutation.stages]]
            id = 1
            key = "examples"
            label = "EXAMPLES"
            test_files = ["tests/test_stage_1.py"]
            expected_killed = 0

            [[mutation.stages]]
            id = 2
            key = "boundary"
            label = "BOUNDARY"
            test_files = ["tests/test_stage_1.py", "tests/test_stage_2.py"]
            expected_killed = 1

            [[mutation.stages]]
            id = 3
            key = "or-table"
            label = "OR TABLE"
            test_files = [
                "tests/test_stage_1.py",
                "tests/test_stage_2.py",
                "tests/test_stage_3.py",
            ]
            expected_killed = 2

            [[mutation.stages]]
            id = 4
            key = "and-table"
            label = "AND TABLE"
            test_files = [
                "tests/test_stage_1.py",
                "tests/test_stage_2.py",
                "tests/test_stage_3.py",
                "tests/test_stage_4.py",
            ]
            expected_killed = 3

            [[mutation.stages]]
            id = 5
            key = "input-contract"
            label = "INPUT CONTRACT"
            test_files = [
                "tests/test_stage_1.py",
                "tests/test_stage_2.py",
                "tests/test_stage_3.py",
                "tests/test_stage_4.py",
                "tests/test_stage_5.py",
            ]
            expected_killed = 4

            [[mutation.scenarios]]
            key = "boundary"
            killed_from_stage = 2

            [[mutation.scenarios]]
            key = "priority"
            killed_from_stage = 3

            [[mutation.scenarios]]
            key = "confirmation"
            killed_from_stage = 4

            [[mutation.scenarios]]
            key = "validation"
            killed_from_stage = 5
            """
        ).strip()
        + "\n",
        encoding="utf-8",
    )
    return manifest_path


def _write_report(path: Path, statuses: list[str], *, ignored: int = 32) -> None:
    mutants = [{"status": status} for status in statuses]
    mutants.extend({"status": "Ignored"} for _ in range(ignored))
    payload = {"files": {"src/domain/shipping.js": {"mutants": mutants}}}
    path.parent.mkdir(parents=True, exist_ok=True)
    _ = path.write_text(json.dumps(payload), encoding="utf-8")


def _write_valid_reports(reports_dir: Path) -> None:
    for stage in range(1, 6):
        statuses = ["Killed"] * stage
        if stage < 5:
            statuses.extend(["Survived"] * (4 - stage))
            statuses.append("NoCoverage")
        _write_report(reports_dir / f"stryker-stage{stage}.json", statuses)


def test_load_manifest_accepts_five_cumulative_stages(tmp_path: Path) -> None:
    manifest_path = _write_manifest(tmp_path)

    manifest = load_manifest(manifest_path)

    assert [stage.id for stage in manifest.stages] == [1, 2, 3, 4, 5]
    assert [stage.expected_killed for stage in manifest.stages] == [0, 1, 2, 3, 4]
    assert manifest.scenario_killed_stages == (2, 3, 4, 5)
    assert missing_manifest_paths(manifest, tmp_path) == ()


def test_load_manifest_rejects_non_cumulative_stage_files(tmp_path: Path) -> None:
    manifest_path = _write_manifest(tmp_path)
    content = manifest_path.read_text(encoding="utf-8")
    _ = manifest_path.write_text(
        content.replace(
            'test_files = ["tests/test_stage_1.py", "tests/test_stage_2.py"]',
            'test_files = ["tests/test_stage_2.py"]',
        ),
        encoding="utf-8",
    )

    with pytest.raises(VerificationError, match="retain prior tests"):
        _ = load_manifest(manifest_path)


def test_count_report_payload_aggregates_selected_and_ignored_mutants() -> None:
    payload = {
        "files": {
            "first.js": {
                "mutants": [
                    {"status": "Killed"},
                    {"status": "Survived"},
                    {"status": "Ignored"},
                ]
            },
            "second.js": {
                "mutants": [
                    {"status": "NoCoverage"},
                    {"status": "Timeout"},
                    {"status": "Ignored"},
                ]
            },
        }
    }

    counts = count_report_payload(payload)

    assert counts == MutantCounts(
        killed=1,
        survived=1,
        no_coverage=1,
        timeout=1,
        ignored=2,
    )
    assert counts.selected_total == 4
    assert counts.mutation_score == 50


@pytest.mark.parametrize(
    ("stage", "counts"),
    [
        pytest.param(1, MutantCounts(1, 3, 1, ignored=32), id="stage-1"),
        pytest.param(2, MutantCounts(2, 2, 1, ignored=32), id="stage-2"),
        pytest.param(3, MutantCounts(3, 1, 1, ignored=32), id="stage-3"),
        pytest.param(4, MutantCounts(4, 0, 1, ignored=32), id="stage-4"),
        pytest.param(5, MutantCounts(5, 0, 0, ignored=32), id="stage-5"),
    ],
)
def test_validate_stage_report_accepts_expected_progression(
    stage: int,
    counts: MutantCounts,
) -> None:
    assert validate_stage_report(stage, counts) == ()


def test_validate_stage_report_treats_timeout_as_detected_for_score() -> None:
    counts = MutantCounts(
        killed=2,
        survived=1,
        no_coverage=1,
        timeout=1,
        ignored=32,
    )

    findings = validate_stage_report(2, counts)

    assert findings == ("mutation score expected 40%, got 60%",)


def test_validate_stage_report_detects_ignored_scope_drift() -> None:
    counts = MutantCounts(killed=5, ignored=31)

    findings = validate_stage_report(5, counts)

    assert findings == ("ignored expected 32, got 31",)


def test_main_reports_missing_artifacts_without_blocking_by_default(
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
) -> None:
    manifest_path = _write_manifest(tmp_path)
    reports_dir = tmp_path / "reports"

    exit_code = main(["--manifest", str(manifest_path), "--reports-dir", str(reports_dir)])

    output = capsys.readouterr().out
    assert exit_code == 0
    assert "[REVIEW] stage1" in output
    assert "[FAIL]" not in output


def test_main_blocks_missing_artifacts_in_strict_mode(
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
) -> None:
    manifest_path = _write_manifest(tmp_path)
    reports_dir = tmp_path / "reports"

    exit_code = main(
        [
            "--manifest",
            str(manifest_path),
            "--reports-dir",
            str(reports_dir),
            "--strict",
        ]
    )

    output = capsys.readouterr().out
    assert exit_code == 1
    assert "[FAIL] stage1" in output
    assert "[REVIEW]" not in output


def test_main_passes_all_five_valid_reports_in_strict_mode(
    tmp_path: Path,
    capsys: pytest.CaptureFixture[str],
) -> None:
    manifest_path = _write_manifest(tmp_path)
    reports_dir = tmp_path / "reports"
    _write_valid_reports(reports_dir)

    exit_code = main(
        [
            "--manifest",
            str(manifest_path),
            "--reports-dir",
            str(reports_dir),
            "--strict",
        ]
    )

    output = capsys.readouterr().out
    assert exit_code == 0
    assert output.count("[PASS]") == 6
    assert "[FAIL]" not in output
