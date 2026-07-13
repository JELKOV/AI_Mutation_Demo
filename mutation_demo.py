import argparse
import os
import subprocess
import sys
import tomllib
from pathlib import Path

from cosmic_ray.mutating import mutate_and_test
from cosmic_ray.work_item import MutationSpec, TestOutcome, WorkerOutcome


ROOT_DIR = Path(__file__).resolve().parent
CONFIG_PATH = ROOT_DIR / "mutation_demo.toml"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run the focused checkout mutation demo.")
    parser.add_argument(
        "--hardened",
        action="store_true",
        help="Include risk-based tests that should detect every focused mutation.",
    )
    return parser.parse_args()


def load_settings() -> dict:
    with CONFIG_PATH.open("rb") as config_file:
        return tomllib.load(config_file)["mutation"]


def relative_path(value: str) -> Path:
    return ROOT_DIR / value


def run_baseline(test_files: list[str]) -> int:
    command = [sys.executable, "-m", "pytest", *test_files, "-q"]
    return subprocess.run(command, cwd=ROOT_DIR, check=False).returncode


def build_test_command(test_files: list[str]) -> str:
    tests = " ".join(Path(test_file).as_posix() for test_file in test_files)
    return f"{Path(sys.executable).as_posix()} -m pytest {tests} -q"


def run_mutation(module_path: Path, scenario: dict, test_files: list[str], timeout: int):
    original_bytes = module_path.read_bytes()
    try:
        return mutate_and_test(
            mutations=[
                MutationSpec(
                    module_path=module_path,
                    operator_name=scenario["operator"],
                    occurrence=scenario["occurrence"],
                    start_pos=(0, 0),
                    end_pos=(0, 1),
                )
            ],
            test_command=build_test_command(test_files),
            timeout=timeout,
        )
    finally:
        module_path.write_bytes(original_bytes)


def main() -> int:
    args = parse_args()
    settings = load_settings()
    test_files = settings["hardened_tests"] if args.hardened else settings["basic_tests"]
    expected_outcome = TestOutcome.KILLED if args.hardened else TestOutcome.SURVIVED
    module_path = relative_path(settings["module_path"])
    scenarios = settings["scenarios"]

    os.chdir(ROOT_DIR)
    mode = "HARDENED" if args.hardened else "BASIC"
    print(f"MODE: {mode}", flush=True)
    print(f"TARGET: {settings['module_path']}", flush=True)
    print(f"MUTATIONS: {len(scenarios)} focused business risks", flush=True)
    print(f"TESTS: {', '.join(test_files)}", flush=True)
    print("\n[1/2] Run tests against the original code", flush=True)

    if run_baseline(test_files) != 0:
        print("STOP: The original code must pass its tests before mutation testing.")
        return 2

    print("\n[2/2] Apply each mutation and run the same tests", flush=True)
    outcomes: list[tuple[str, TestOutcome]] = []

    for index, scenario in enumerate(scenarios, start=1):
        print(f"\n--- {index}/{len(scenarios)} {scenario['label']} ---", flush=True)
        print(f"MUTATION: {scenario['description']}", flush=True)
        result = run_mutation(
            module_path,
            scenario,
            test_files,
            settings["timeout_seconds"],
        )

        if result.diff:
            print(result.diff)

        if result.worker_outcome != WorkerOutcome.NORMAL or result.test_outcome is None:
            print(f"RESULT: {result.worker_outcome.value.upper()}")
            if result.output:
                print(result.output)
            return 3

        outcomes.append((scenario["label"], result.test_outcome))
        print(f"RESULT: {result.test_outcome.value.upper()}")
        if result.test_outcome == TestOutcome.KILLED and result.output:
            failing_line = next(
                (line for line in result.output.splitlines() if line.startswith("FAILED ")),
                None,
            )
            if failing_line:
                print(f"DETECTED BY: {failing_line.removeprefix('FAILED ')}")

    print("\n=== SUMMARY ===")
    for label, outcome in outcomes:
        print(f"{label:<28} {outcome.value.upper()}")

    unexpected = [label for label, outcome in outcomes if outcome != expected_outcome]
    if unexpected:
        print(f"ERROR: Expected every mutation to be {expected_outcome.value.upper()} in {mode} mode.")
        return 4

    if expected_outcome == TestOutcome.SURVIVED:
        print("MEANING: Happy-path tests stayed green after all four business rules changed.")
    else:
        print("MEANING: Risk-based tests detected all four changed business rules.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
