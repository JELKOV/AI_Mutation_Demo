from pathlib import Path

import pytest

from mutation_demo import CliArguments, selected_stage
from mutation_suite import load_mutation_suite


ROOT_DIR = Path(__file__).resolve().parents[1]
SUITE = load_mutation_suite(ROOT_DIR / "mutation_demo.toml")


@pytest.mark.parametrize(
    ("stage_id", "key", "new_test_file", "expected_killed"),
    [
        pytest.param(1, "examples", "tests/test_shipping_01_examples.py", 0, id="stage-1"),
        pytest.param(2, "boundary", "tests/test_shipping_02_boundary.py", 1, id="stage-2"),
        pytest.param(
            3,
            "priority-decision-table",
            "tests/test_shipping_03_priority_decision_table.py",
            2,
            id="stage-3",
        ),
        pytest.param(
            4,
            "confirmation-state-table",
            "tests/test_shipping_04_confirmation_state_table.py",
            3,
            id="stage-4",
        ),
        pytest.param(
            5,
            "input-contract",
            "tests/test_shipping_05_input_contract.py",
            4,
            id="stage-5",
        ),
    ],
)
def test_stage_contract(
    stage_id: int,
    key: str,
    new_test_file: str,
    expected_killed: int,
) -> None:
    stage = SUITE.stage(stage_id)

    assert stage.key == key
    assert stage.test_files[-1] == new_test_file
    assert len(stage.test_files) == stage_id
    assert stage.expected_killed == expected_killed


def test_stage_test_files_are_cumulative() -> None:
    for previous, current in zip(SUITE.stages, SUITE.stages[1:]):
        assert current.test_files[:-1] == previous.test_files


def test_scenario_detection_metadata_matches_each_stage_score() -> None:
    for stage in SUITE.stages:
        expected_killed = sum(
            scenario.should_be_killed_at(stage.id) for scenario in SUITE.scenarios
        )

        assert expected_killed == stage.expected_killed


def test_hardened_alias_targets_the_complete_suite() -> None:
    hardened = selected_stage(CliArguments(hardened=True), SUITE)

    assert hardened.id == SUITE.stages[-1].id
    assert hardened.expected_killed == len(SUITE.scenarios)
