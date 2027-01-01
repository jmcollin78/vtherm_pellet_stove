"""Resolution, provenance and scope switching of the effective configuration."""

from __future__ import annotations

import pytest
from homeassistant.config_entries import ConfigEntry, ConfigEntryState

from custom_components.vtherm_pellet_stove import config_store
from custom_components.vtherm_pellet_stove.config_store import (
    ConfigStoreError,
    resolve_effective,
    validate_values,
)
from custom_components.vtherm_pellet_stove.const import (
    CONF_HYSTERESIS_ON,
    CONF_MIN_ON_DURATION_MIN,
    CONF_POWER_MIN_LEVEL_INTERVAL_MIN,
    CONF_TARGET_VTHERM,
    DEFAULT_OPTIONS,
    DOMAIN,
    ERR_INVALID_TYPE,
    ERR_NO_GLOBAL_ENTRY,
    ERR_OUT_OF_RANGE,
    ERR_UNKNOWN_FIELD,
    SCOPE_DEDICATED,
    SCOPE_GLOBAL,
)

UID = "vt-uid-1"


@pytest.mark.parametrize(
    ("value", "expected"),
    [(0, {}), (120, {}), (-1, ERR_OUT_OF_RANGE), (121, ERR_OUT_OF_RANGE), (0.5, ERR_INVALID_TYPE)],
)
def test_power_interval_validation(value, expected):
    errors = validate_values({CONF_POWER_MIN_LEVEL_INTERVAL_MIN: value})
    assert errors == ({} if expected == {} else {CONF_POWER_MIN_LEVEL_INTERVAL_MIN: expected})


def _entry(hass, *, target: str | None, data: dict, unique_id: str) -> ConfigEntry:
    """Add a config entry of this integration to the fake registry."""
    entry = ConfigEntry(
        domain=DOMAIN,
        data={**({CONF_TARGET_VTHERM: target} if target else {}), **data},
        options={},
        title=unique_id,
        unique_id=unique_id,
        source="user",
        minor_version=1,
        version=1,
        discovery_keys={},
        subentries_data=None,
        state=ConfigEntryState.LOADED,
    )
    hass.config_entries._entries[entry.entry_id] = entry
    return entry


@pytest.fixture(name="global_entry")
def global_entry_fixture(hass):
    """The installation-wide defaults entry."""
    return _entry(
        hass,
        target=None,
        data={**DEFAULT_OPTIONS, CONF_HYSTERESIS_ON: 1.2},
        unique_id=DOMAIN,
    )


# ---------------------------------------------------------------------------
# Resolution and provenance
# ---------------------------------------------------------------------------


def test_defaults_when_no_entry_exists(hass):
    """Without any entry the effective values are the schema defaults."""
    effective = resolve_effective(hass, UID)
    assert effective.values == DEFAULT_OPTIONS
    assert effective.scope == SCOPE_GLOBAL
    assert effective.entry_id is None
    assert effective.has_entry is False


def test_global_entry_is_the_source_for_an_uncovered_thermostat(hass, global_entry):
    """A thermostat without a dedicated entry reports the global provenance."""
    effective = resolve_effective(hass, UID)
    assert effective.values[CONF_HYSTERESIS_ON] == 1.2
    assert effective.scope == SCOPE_GLOBAL
    assert effective.entry_id == global_entry.entry_id


def test_dedicated_entry_replaces_the_global_one_entirely(hass, global_entry):
    """The dedicated entry is complete: no value is inherited from the global."""
    _entry(
        hass,
        target=UID,
        data={**DEFAULT_OPTIONS, CONF_HYSTERESIS_ON: 3.0},
        unique_id=f"{DOMAIN}-{UID}",
    )
    effective = resolve_effective(hass, UID)
    assert effective.values[CONF_HYSTERESIS_ON] == 3.0
    assert effective.scope == SCOPE_DEDICATED
    # A key absent from the dedicated data falls back to the schema default,
    # not to the global entry.
    assert effective.values[CONF_MIN_ON_DURATION_MIN] == (
        DEFAULT_OPTIONS[CONF_MIN_ON_DURATION_MIN]
    )


def test_other_thermostats_keep_the_global_values(hass, global_entry):
    """A dedicated entry of one thermostat does not affect another."""
    _entry(
        hass,
        target="other",
        data={**DEFAULT_OPTIONS, CONF_HYSTERESIS_ON: 4.0},
        unique_id=f"{DOMAIN}-other",
    )
    assert resolve_effective(hass, UID).scope == SCOPE_GLOBAL
    assert resolve_effective(hass, UID).values[CONF_HYSTERESIS_ON] == 1.2
    assert resolve_effective(hass, "other").scope == SCOPE_DEDICATED


def test_entry_options_win_over_entry_data(hass):
    """The options mapping is read first, as the regulation already does."""
    entry = _entry(
        hass,
        target=None,
        data={**DEFAULT_OPTIONS, CONF_HYSTERESIS_ON: 0.4},
        unique_id=DOMAIN,
    )
    hass.config_entries._entries[entry.entry_id] = ConfigEntry(
        domain=DOMAIN,
        data=entry.data,
        options={CONF_HYSTERESIS_ON: 2.5},
        title=entry.title,
        unique_id=DOMAIN,
        source="user",
        minor_version=1,
        version=1,
        discovery_keys={},
        subentries_data=None,
        entry_id=entry.entry_id,
        state=ConfigEntryState.LOADED,
    )
    assert resolve_effective(hass, UID).values[CONF_HYSTERESIS_ON] == 2.5


def test_existing_entries_default_power_interval_per_scope(hass):
    global_entry = _entry(hass, target=None, data={}, unique_id=DOMAIN)
    dedicated = _entry(hass, target=UID, data={}, unique_id=f"{DOMAIN}-{UID}")
    assert resolve_effective(hass, UID).values[CONF_POWER_MIN_LEVEL_INTERVAL_MIN] == 10
    assert resolve_effective(hass, "other").values[CONF_POWER_MIN_LEVEL_INTERVAL_MIN] == 10
    config_store.apply_values(hass, global_entry, {CONF_POWER_MIN_LEVEL_INTERVAL_MIN: 120})
    config_store.apply_values(hass, dedicated, {CONF_POWER_MIN_LEVEL_INTERVAL_MIN: 0})
    assert resolve_effective(hass, UID).values[CONF_POWER_MIN_LEVEL_INTERVAL_MIN] == 0
    assert resolve_effective(hass, "other").values[CONF_POWER_MIN_LEVEL_INTERVAL_MIN] == 120


# ---------------------------------------------------------------------------
# Scope switching
# ---------------------------------------------------------------------------


async def test_switching_to_dedicated_keeps_the_effective_values(hass, global_entry):
    """Creating the dedicated entry copies the effective values, not defaults."""
    before = resolve_effective(hass, UID)
    created = await config_store.async_create_dedicated_entry(hass, UID, "Living room")
    after = resolve_effective(hass, UID)

    assert created.data[CONF_HYSTERESIS_ON] == 1.2
    assert after.scope == SCOPE_DEDICATED
    assert after.values == before.values
    assert after.entry_id != before.entry_id


async def test_creating_a_dedicated_entry_is_idempotent(hass, global_entry):
    """Asking twice returns the same entry instead of creating a duplicate."""
    first = await config_store.async_create_dedicated_entry(hass, UID, "Living room")
    second = await config_store.async_create_dedicated_entry(hass, UID, "Living room")
    assert first.entry_id == second.entry_id
    assert len(hass.config_entries.async_entries(DOMAIN)) == 2


async def test_switching_back_removes_the_dedicated_entry(hass, global_entry):
    """Removing the dedicated entry restores the global provenance and values."""
    await config_store.async_create_dedicated_entry(hass, UID, "Living room")
    removed = await config_store.async_remove_dedicated_entry(hass, UID)
    effective = resolve_effective(hass, UID)

    assert removed is True
    assert effective.scope == SCOPE_GLOBAL
    assert effective.entry_id == global_entry.entry_id
    assert effective.values[CONF_HYSTERESIS_ON] == 1.2


async def test_removing_without_dedicated_entry_is_a_no_op(hass, global_entry):
    """Removing a dedicated entry that does not exist reports False."""
    assert await config_store.async_remove_dedicated_entry(hass, UID) is False
    assert resolve_effective(hass, UID).scope == SCOPE_GLOBAL


async def test_switching_to_dedicated_without_global_entry_is_refused(hass):
    """No global entry means nothing to personalise: the switch is refused."""
    with pytest.raises(ConfigStoreError) as raised:
        await config_store.async_create_dedicated_entry(hass, UID, "Living room")

    assert raised.value.code == ERR_NO_GLOBAL_ENTRY
    assert hass.config_entries.async_entries(DOMAIN) == []


# ---------------------------------------------------------------------------
# Validation
# ---------------------------------------------------------------------------


def test_a_valid_batch_produces_no_error():
    """Every accepted field type passes validation."""
    assert (
        validate_values(
            {
                CONF_HYSTERESIS_ON: 0.5,
                CONF_MIN_ON_DURATION_MIN: 30,
                "power_control_enabled": True,
                "power_control_attribute": "fan_mode",
                "power_levels": ["1", "2"],
            }
        )
        == {}
    )


def test_each_faulty_field_is_reported():
    """A batch with several faults names every one of them."""
    errors = validate_values(
        {
            CONF_HYSTERESIS_ON: 9.0,
            CONF_MIN_ON_DURATION_MIN: "not a number",
            "unknown_key": 1,
        }
    )
    assert errors[CONF_HYSTERESIS_ON] == ERR_OUT_OF_RANGE
    assert errors[CONF_MIN_ON_DURATION_MIN] == ERR_INVALID_TYPE
    assert errors["unknown_key"] == ERR_UNKNOWN_FIELD


def test_bounds_are_inclusive():
    """The bound itself is accepted, one step outside is refused."""
    assert validate_values({CONF_HYSTERESIS_ON: 0.0}) == {}
    assert validate_values({CONF_HYSTERESIS_ON: 5.0}) == {}
    assert validate_values({CONF_HYSTERESIS_ON: 5.01})[CONF_HYSTERESIS_ON] == (
        ERR_OUT_OF_RANGE
    )


def test_booleans_are_not_accepted_as_numbers():
    """A boolean is not a number, even though Python treats it as an int."""
    assert validate_values({CONF_MIN_ON_DURATION_MIN: True})[
        CONF_MIN_ON_DURATION_MIN
    ] == ERR_INVALID_TYPE


def test_writing_a_batch_updates_data_and_clears_options(hass, global_entry):
    """A validated batch lands in data, with no stale options left behind."""
    config_store.apply_values(hass, global_entry, {CONF_HYSTERESIS_ON: 2.0})
    updated = hass.config_entries.async_get_entry(global_entry.entry_id)

    assert updated.data[CONF_HYSTERESIS_ON] == 2.0
    assert dict(updated.options) == {}
    assert resolve_effective(hass, UID).values[CONF_HYSTERESIS_ON] == 2.0
