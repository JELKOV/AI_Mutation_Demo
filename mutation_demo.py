import argparse
import os
import shlex
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

from cosmic_ray.mutating import mutate_and_test  # pyright: ignore[reportMissingTypeStubs, reportUnknownVariableType]
from cosmic_ray.work_item import (  # pyright: ignore[reportMissingTypeStubs]
    MutationSpec,
    TestOutcome,
    WorkerOutcome,
    WorkResult,
)

from mutation_suite import MutationScenario, MutationStage, MutationSuite, load_mutation_suite


ROOT_DIR = Path(__file__).resolve().parent
CONFIG_PATH = ROOT_DIR / "mutation_demo.toml"


@dataclass
class CliArguments(argparse.Namespace):
    stage: int | None = None
    hardened: bool = False


def parse_args(suite: MutationSuite) -> CliArguments:
    parser = argparse.ArgumentParser(description="Run the staged checkout mutation demo.")
    stage_selection = parser.add_mutually_exclusive_group()
    _ = stage_selection.add_argument(
        "--stage",
        type=int,
        choices=[stage.id for stage in suite.stages],
        help=f"Run a cumulative test stage (default: {suite.default_stage}).",
    )
    _ = stage_selection.add_argument(
        "--hardened",
        action="store_true",
        help=f"Backward-compatible alias for --stage {suite.hardened_stage}.",
    )
    return parser.parse_args(namespace=CliArguments())


def selected_stage(args: CliArguments, suite: MutationSuite) -> MutationStage:
    if args.hardened:
        return suite.stage(suite.hardened_stage)
    return suite.stage(args.stage if args.stage is not None else suite.default_stage)


def run_baseline(test_files: tuple[str, ...]) -> int:
    command = [sys.executable, "-m", "pytest", "-q", *test_files]
    return subprocess.run(command, cwd=ROOT_DIR, check=False).returncode


def build_test_command(test_files: tuple[str, ...]) -> str:
    # Cosmic Ray parses this string with POSIX ``shlex.split`` on every platform.
    # Forward slashes keep a Windows executable path from losing its backslashes.
    command = [Path(sys.executable).as_posix(), "-m", "pytest", "-q", "-x", *test_files]
    return shlex.join(command)


def run_mutation(
    module_path: Path,
    scenario: MutationScenario,
    test_files: tuple[str, ...],
    timeout: int,
) -> WorkResult:
    original_bytes = module_path.read_bytes()
    try:
        return mutate_and_test(
            mutations=[
                MutationSpec(
                    module_path=module_path,
                    operator_name=scenario.operator,
                    occurrence=scenario.occurrence,
                    start_pos=(0, 0),
                    end_pos=(0, 1),
                )
            ],
            test_command=build_test_command(test_files),
            timeout=timeout,
        )
    finally:
        _ = module_path.write_bytes(original_bytes)


def expected_outcome(scenario: MutationScenario, stage_id: int) -> TestOutcome:
    if scenario.should_be_killed_at(stage_id):
        return TestOutcome.KILLED
    return TestOutcome.SURVIVED


def main() -> int:
    suite = load_mutation_suite(CONFIG_PATH)
    args = parse_args(suite)
    stage = selected_stage(args, suite)

    os.chdir(ROOT_DIR)
    print(f"MODE: STAGE {stage.id}/{len(suite.stages)} - {stage.label}", flush=True)
    if args.hardened:
        print(f"ALIAS: --hardened maps to --stage {stage.id}", flush=True)
    print(f"STAGE KEY: {stage.key}", flush=True)
    print(f"TARGET: {suite.module_path}", flush=True)
    print(f"MUTATIONS: {len(suite.scenarios)} focused business risks", flush=True)
    expected_survived = len(suite.scenarios) - stage.expected_killed
    expected_summary = f"EXPECTED: {stage.expected_killed} killed / {expected_survived} survived"
    print(expected_summary, flush=True)
    print(f"TESTS: {', '.join(stage.test_files)}", flush=True)
    print("\n[1/2] Run the cumulative tests against the original code", flush=True)

    if run_baseline(stage.test_files) != 0:
        print("STOP: The original code must pass its tests before mutation testing.")
        return 2

    print("\n[2/2] Apply each mutation and run the same tests with pytest -x", flush=True)
    outcomes: list[tuple[MutationScenario, TestOutcome]] = []

    for index, scenario in enumerate(suite.scenarios, start=1):
        print(f"\n--- {index}/{len(suite.scenarios)} {scenario.label} ---", flush=True)
        print(f"MUTATION: {scenario.description}", flush=True)
        result = run_mutation(
            suite.module_file,
            scenario,
            stage.test_files,
            suite.timeout_seconds,
        )

        if result.diff:
            print(result.diff)

        if result.worker_outcome != WorkerOutcome.NORMAL or result.test_outcome is None:
            print(f"RESULT: {result.worker_outcome.value.upper()}")
            if result.output:
                print(result.output)
            return 3

        outcomes.append((scenario, result.test_outcome))
        print(f"RESULT: {result.test_outcome.value.upper()}")
        if result.test_outcome == TestOutcome.INCOMPETENT and result.output:
            print(result.output)
        if result.test_outcome == TestOutcome.KILLED and result.output:
            failing_line = next(
                (line for line in result.output.splitlines() if line.startswith("FAILED ")),
                None,
            )
            if failing_line:
                print(f"DETECTED BY: {failing_line.removeprefix('FAILED ')}")

    print("\n=== SUMMARY ===")
    for scenario, outcome in outcomes:
        expected = expected_outcome(scenario, stage.id)
        summary_line = (
            f"{scenario.label:<28} {outcome.value.upper():<10}"
            + f" (expected {expected.value.upper()})"
        )
        print(summary_line)

    killed_count = sum(outcome == TestOutcome.KILLED for _, outcome in outcomes)
    unexpected = [
        scenario.label
        for scenario, outcome in outcomes
        if outcome != expected_outcome(scenario, stage.id)
    ]
    if killed_count != stage.expected_killed or unexpected:
        error_message = (
            f"ERROR: Stage {stage.id} expected exactly {stage.expected_killed} killed mutations,"
            + f" but observed {killed_count}."
        )
        print(error_message)
        if unexpected:
            print(f"UNEXPECTED SCENARIOS: {', '.join(unexpected)}")
        return 4

    meaning = (
        f"MEANING: Stage {stage.id} detected {killed_count}/{len(suite.scenarios)}"
        + " focused business risks exactly as declared in the suite manifest."
    )
    print(meaning)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
