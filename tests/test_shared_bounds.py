"""Shared option bounds: the options form and the command validation agree.

The integration has two write paths to the same config entry: the Home Assistant
options form, built by :func:`build_options_schema`, and the dashboard cards,
which call the WebSocket commands and are validated by :mod:`config_store`. Both
read :data:`CONFIG_FIELDS`, so this module checks that the form really consumes
that table: a divergence would let a value be accepted in one place and refused
in the other.
"""

from __future__ import annotations

import pytest

from custom_components.vtherm_pellet_stove.config_flow import build_options_schema
from custom_components.vtherm_pellet_stove.config_store import validate_values
from custom_components.vtherm_pellet_stove.const import (
    CONFIG_FIELD_BY_KEY,
    CONFIG_FIELDS,
    DEFAULT_OPTIONS,
    ERR_OUT_OF_RANGE,
)


def _selector_configs(schema):
    """Return the numeric selector bounds of a built schema, by config key."""
    bounds: dict[str, tuple[float, float, float]] = {}
    for key, value in schema.schema.items():
        name = key.schema if hasattr(key, "schema") else key
        config = getattr(value, "config", None)
        if isinstance(config, dict) and "min" in config:
            bounds[str(name)] = (config["min"], config["max"], config["step"])
    return bounds


def test_form_declares_every_shared_field_once():
    """The options form exposes exactly the fields of the shared table."""
    schema = build_options_schema(dict(DEFAULT_OPTIONS))
    keys = [
        str(key.schema if hasattr(key, "schema") else key) for key in schema.schema
    ]
    assert keys == [field.key for field in CONFIG_FIELDS]
    assert len(keys) == len(set(keys))


def test_form_numeric_bounds_match_the_shared_table():
    """Every number drawn by the form uses the bounds of the shared table."""
    bounds = _selector_configs(build_options_schema(dict(DEFAULT_OPTIONS)))
    expected = {
        field.key: (field.min, field.max, field.step)
        for field in CONFIG_FIELDS
        if field.numeric and field.min is not None and field.max is not None
    }
    assert bounds == expected


@pytest.mark.parametrize(
    ("key", "value"),
    [
        ("hysteresis_on", 5.0),
        ("hysteresis_on", 0.0),
        ("min_on_duration_min", 240),
        ("cooldown_duration_min", 60),
        ("safety_room_temp", 15.0),
        ("power_boost_duration_min", 0),
    ],
)
def test_edges_accepted_by_the_form_are_accepted_by_validation(key, value):
    """A value at the bound of the form passes the command validation."""
    assert validate_values({key: value}) == {}


@pytest.mark.parametrize(
    ("key", "value"),
    [
        ("hysteresis_on", 5.01),
        ("min_on_duration_min", 241),
        ("cooldown_duration_min", -1),
        ("safety_room_temp", 14.9),
        ("power_boost_duration_min", 121),
    ],
)
def test_values_refused_by_the_form_are_refused_by_validation(key, value):
    """A value outside the bound of the form is refused, with the same bound."""
    errors = validate_values({key: value})
    assert errors.get(key) == ERR_OUT_OF_RANGE


def test_every_bounded_field_is_covered_by_the_validation():
    """No bounded field of the shared table escapes the command validation."""
    bounded = {field.key for field in CONFIG_FIELDS if field.numeric}
    for key in bounded:
        field = CONFIG_FIELD_BY_KEY[key]
        too_high = field.max + (field.step or 1)
        assert validate_values({key: too_high}).get(key) == ERR_OUT_OF_RANGE
