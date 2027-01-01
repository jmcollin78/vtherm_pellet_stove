"""Tests for the power regulation temperature history."""

from datetime import datetime, timedelta, timezone

import pytest

from custom_components.vtherm_pellet_stove.pellet.temperature_history import (
    TemperatureHistory,
)


NOW = datetime(2026, 1, 15, 20, tzinfo=timezone.utc)


def test_slope_requires_ten_minutes_and_includes_identical_samples() -> None:
    history = TemperatureHistory()
    assert history.sample(NOW, 20.0) is None
    assert history.sample(NOW + timedelta(minutes=9), 20.0) is None
    assert history.sample(NOW + timedelta(minutes=10), 20.0) == 0


def test_slope_uses_oldest_and_newest_valid_samples() -> None:
    history = TemperatureHistory()
    history.sample(NOW, 20.0)
    history.sample(NOW + timedelta(minutes=4), 20.0)
    assert history.sample(NOW + timedelta(minutes=12), 20.1) == pytest.approx(0.5)


def test_samples_expire_after_fifteen_minutes() -> None:
    history = TemperatureHistory()
    history.sample(NOW, 20.0)
    assert history.sample(NOW + timedelta(minutes=15), 20.1) == pytest.approx(0.4)
    assert history.sample(NOW + timedelta(minutes=16), 20.1) is None


@pytest.mark.parametrize("temperature", [None, float("nan"), float("inf"), -float("inf")])
def test_invalid_samples_are_not_recorded(temperature: float | None) -> None:
    history = TemperatureHistory()
    history.sample(NOW, 20.0)
    assert history.sample(NOW + timedelta(minutes=10), temperature) is None
    assert history.sample(NOW + timedelta(minutes=12), 20.1) == pytest.approx(0.5)


def test_non_increasing_timestamps_do_not_modify_history() -> None:
    history = TemperatureHistory()
    history.sample(NOW, 20.0)
    assert history.sample(NOW, 30.0) is None
    assert history.sample(NOW - timedelta(minutes=1), 30.0) is None
    assert history.sample(NOW + timedelta(minutes=12), 20.1) == pytest.approx(0.5)
