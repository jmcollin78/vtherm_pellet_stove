"""The three WebSocket commands that serve the dashboard cards.

The cards cannot use the dashboard draft: the dashboard does not persist the
configuration of a third-party plugin. They therefore read and write through
these commands, which are the contract the committed bundle depends on.

The tests pin what the cards rely on:

- the read command returns the effective values, their provenance and the field
  table the card draws;
- the write command reports every faulty field, and writes nothing at all when
  one value is refused;
- the scope command creates and removes the dedicated entry with an immediate
  effect;
- all three refuse a non-administrator.

The traffic goes through the real Home Assistant WebSocket API, so the schemas,
the decorators and the admin check are exercised as in production.
"""

from __future__ import annotations

import pytest
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.util.unit_system import US_CUSTOMARY_SYSTEM
from pytest_homeassistant_custom_component.typing import MockHAClientWebSocket

from custom_components.vtherm_pellet_stove.const import (
    CONF_HYSTERESIS_ON,
    CONF_MAX_ON_PERCENT,
    CONF_MIN_ON_DURATION_MIN,
    CONF_POWER_MIN_LEVEL_INTERVAL_MIN,
    CONF_TARGET_VTHERM,
    DEFAULT_OPTIONS,
    DOMAIN,
    ERR_INVALID_TYPE,
    ERR_NO_CONFIG_ENTRY,
    ERR_NO_GLOBAL_ENTRY,
    ERR_OUT_OF_RANGE,
    ERR_UNKNOWN_FIELD,
    SCOPE_DEDICATED,
    SCOPE_GLOBAL,
    WS_GET_CONFIG,
    WS_SAVE_CONFIG,
    WS_SET_SCOPE,
)
from custom_components.vtherm_pellet_stove.websocket_api import (
    async_register_commands,
)

UID = "vt-uid-ws"


def _add_entry(hass, *, target: str | None, data: dict, unique_id: str) -> ConfigEntry:
    """Add a config entry of this integration to the registry."""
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


def _entries(hass) -> list[ConfigEntry]:
    """Return the config entries of this integration."""
    return hass.config_entries.async_entries(DOMAIN)


@pytest.fixture(name="global_entry")
def global_entry_fixture(hass):
    """The installation-wide defaults entry."""
    return _add_entry(
        hass,
        target=None,
        data={**DEFAULT_OPTIONS, CONF_HYSTERESIS_ON: 1.2},
        unique_id=DOMAIN,
    )


@pytest.fixture(name="ws")
async def ws_fixture(hass, hass_ws_client):
    """An authenticated administrator WebSocket client."""
    async_register_commands(hass)
    return await hass_ws_client()


async def _get(ws, thermostat: str | None = None) -> dict:
    """Send the read command and return its answer."""
    payload: dict = {"type": WS_GET_CONFIG}
    if thermostat is not None:
        payload["thermostat"] = thermostat
    await ws.send_json_auto_id(payload)
    return await ws.receive_json()


async def _save(ws, values: dict, thermostat: str | None = None) -> dict:
    """Send the write command and return its answer."""
    payload: dict = {"type": WS_SAVE_CONFIG, "values": values}
    if thermostat is not None:
        payload["thermostat"] = thermostat
    await ws.send_json_auto_id(payload)
    return await ws.receive_json()


async def _scope(ws, scope: str, thermostat: str = UID) -> dict:
    """Send the scope command and return its answer."""
    await ws.send_json_auto_id(
        {"type": WS_SET_SCOPE, "thermostat": thermostat, "scope": scope}
    )
    return await ws.receive_json()


# ---------------------------------------------------------------------------
# Reading
# ---------------------------------------------------------------------------


async def test_get_returns_effective_values_and_scope(ws, global_entry):
    """The read command answers with the values the regulation uses."""
    response = await _get(ws)

    assert response["success"] is True
    result = response["result"]
    assert result["scope"] == SCOPE_GLOBAL
    assert result["entry_id"] == global_entry.entry_id
    assert result["values"][CONF_HYSTERESIS_ON] == 1.2
    assert result["thermostat"] is None


async def test_get_returns_the_field_table_to_draw(ws):
    """The card draws its controls from the field table the command returns."""
    result = (await _get(ws))["result"]

    fields = {field["key"]: field for field in result["fields"]}
    assert CONF_MIN_ON_DURATION_MIN in fields
    duration = fields[CONF_MIN_ON_DURATION_MIN]
    assert duration["kind"] == "integer"
    assert (duration["min"], duration["max"], duration["step"]) == (0, 240, 1)
    assert duration["unit"] == "min"


@pytest.mark.parametrize("value", [0, 120])
async def test_power_interval_websocket_accepts_bounds(ws, global_entry, value):
    fields = {field["key"]: field for field in (await _get(ws))["result"]["fields"]}
    interval = fields[CONF_POWER_MIN_LEVEL_INTERVAL_MIN]
    assert (interval["kind"], interval["min"], interval["max"], interval["step"]) == (
        "integer", 0, 120, 1
    )
    result = (await _save(ws, {CONF_POWER_MIN_LEVEL_INTERVAL_MIN: value}))["result"]
    assert result["saved"] is True
    assert result["values"][CONF_POWER_MIN_LEVEL_INTERVAL_MIN] == value
    assert global_entry.data[CONF_POWER_MIN_LEVEL_INTERVAL_MIN] == value


@pytest.mark.parametrize("value", [-1, 121, 1.5, True])
async def test_power_interval_websocket_rejects_invalid_batch(ws, global_entry, value):
    before = dict(global_entry.data)
    result = (
        await _save(ws, {CONF_POWER_MIN_LEVEL_INTERVAL_MIN: value, CONF_HYSTERESIS_ON: 2})
    )["result"]
    assert result["saved"] is False
    assert CONF_POWER_MIN_LEVEL_INTERVAL_MIN in result["errors"]
    assert dict(global_entry.data) == before


async def test_get_prefers_the_dedicated_entry(hass, ws, global_entry):
    """A thermostat with its own entry reports the dedicated scope."""
    _add_entry(
        hass,
        target=UID,
        data={**DEFAULT_OPTIONS, CONF_HYSTERESIS_ON: 2.5},
        unique_id=f"{DOMAIN}-{UID}",
    )

    result = (await _get(ws, UID))["result"]

    assert result["scope"] == SCOPE_DEDICATED
    assert result["values"][CONF_HYSTERESIS_ON] == 2.5


async def test_get_refuses_a_non_admin(
    hass, hass_ws_client, hass_read_only_access_token
):
    """Reading the configuration of the installation requires administrator."""
    async_register_commands(hass)
    client = await hass_ws_client(access_token=hass_read_only_access_token)
    await client.send_json_auto_id({"type": WS_GET_CONFIG})
    response = await client.receive_json()

    assert response["success"] is False
    assert response["error"]["code"] == "unauthorized"


# ---------------------------------------------------------------------------
# Writing
# ---------------------------------------------------------------------------


async def test_save_writes_the_batch_and_returns_the_new_state(ws, global_entry):
    """A valid batch is written and the answer reflects the stored values."""
    response = await _save(ws, {CONF_HYSTERESIS_ON: 3.0})

    assert response["success"] is True
    result = response["result"]
    assert result["saved"] is True
    assert result["errors"] == {}
    assert result["values"][CONF_HYSTERESIS_ON] == 3.0
    assert global_entry.data[CONF_HYSTERESIS_ON] == 3.0


async def test_save_clears_the_options_mapping(hass, ws, global_entry):
    """The write lands in ``data`` and leaves no stale ``options`` behind."""
    hass.config_entries.async_update_entry(
        global_entry, options={CONF_HYSTERESIS_ON: 0.1}
    )
    assert global_entry.options == {CONF_HYSTERESIS_ON: 0.1}

    await _save(ws, {CONF_HYSTERESIS_ON: 3.0})

    assert global_entry.options == {}


async def test_save_reports_every_faulty_field_and_writes_nothing(ws, global_entry):
    """Two refused values are both named, and the entry keeps its values."""
    response = await _save(
        ws,
        {
            CONF_HYSTERESIS_ON: 9.0,
            CONF_MIN_ON_DURATION_MIN: "long",
            "no_such_option": 1,
        },
    )

    assert response["success"] is True
    result = response["result"]
    assert result["saved"] is False
    assert result["errors"] == {
        CONF_HYSTERESIS_ON: ERR_OUT_OF_RANGE,
        CONF_MIN_ON_DURATION_MIN: ERR_INVALID_TYPE,
        "no_such_option": ERR_UNKNOWN_FIELD,
    }
    assert global_entry.data[CONF_HYSTERESIS_ON] == 1.2


async def test_save_reports_out_of_range_on_the_upper_bound(ws, global_entry):
    """A value above the shared upper bound is refused."""
    result = (await _save(ws, {CONF_MAX_ON_PERCENT: 1.5}))["result"]

    assert result["errors"] == {CONF_MAX_ON_PERCENT: ERR_OUT_OF_RANGE}
    assert global_entry.data[CONF_MAX_ON_PERCENT] == DEFAULT_OPTIONS[CONF_MAX_ON_PERCENT]


async def test_save_accepts_the_bounds_themselves(ws, global_entry):
    """The bounds are inclusive, as in the options form."""
    result = (await _save(ws, {CONF_MAX_ON_PERCENT: 1.0}))["result"]

    assert result["errors"] == {}
    assert global_entry.data[CONF_MAX_ON_PERCENT] == 1.0


async def test_save_without_any_entry_is_an_error(ws):
    """With no entry at all there is nothing to write into."""
    response = await _save(ws, {CONF_HYSTERESIS_ON: 1.0})

    assert response["success"] is False
    assert response["error"]["code"] == ERR_NO_CONFIG_ENTRY


async def test_save_refuses_a_non_admin(
    hass, hass_ws_client, hass_read_only_access_token
):
    """Writing the configuration of the installation requires administrator."""
    async_register_commands(hass)
    client = await hass_ws_client(access_token=hass_read_only_access_token)
    await client.send_json_auto_id(
        {"type": WS_SAVE_CONFIG, "values": {CONF_HYSTERESIS_ON: 1.0}}
    )
    response = await client.receive_json()

    assert response["success"] is False
    assert response["error"]["code"] == "unauthorized"


# ---------------------------------------------------------------------------
# Scope switching
# ---------------------------------------------------------------------------


async def test_scope_creates_a_dedicated_entry_with_the_effective_values(
    hass, ws, global_entry
):
    """Personalising a thermostat copies the values it already runs with."""
    response = await _scope(ws, SCOPE_DEDICATED)

    assert response["success"] is True
    result = response["result"]
    assert result["scope"] == SCOPE_DEDICATED
    assert result["values"][CONF_HYSTERESIS_ON] == 1.2
    assert len(_entries(hass)) == 2


async def test_scope_removes_the_dedicated_entry(hass, ws, global_entry):
    """Removing the personalisation returns the thermostat to the global entry."""
    await _scope(ws, SCOPE_DEDICATED)

    result = (await _scope(ws, SCOPE_GLOBAL))["result"]

    assert result["scope"] == SCOPE_GLOBAL
    assert result["values"][CONF_HYSTERESIS_ON] == 1.2
    assert len(_entries(hass)) == 1


async def test_scope_is_idempotent(hass, ws, global_entry):
    """Asking twice for the same scope keeps a single entry."""
    await _scope(ws, SCOPE_DEDICATED)
    result = (await _scope(ws, SCOPE_DEDICATED))["result"]

    assert result["scope"] == SCOPE_DEDICATED
    assert len(_entries(hass)) == 2


async def test_scope_back_to_global_without_dedicated_entry_is_quiet(
    hass, ws, global_entry
):
    """Removing a personalisation that does not exist is not an error."""
    result = (await _scope(ws, SCOPE_GLOBAL))["result"]

    assert result["scope"] == SCOPE_GLOBAL
    assert len(_entries(hass)) == 1


async def test_scope_dedicated_without_global_entry_is_refused(hass, ws):
    """Without the global entry there is nothing to personalise."""
    response = await _scope(ws, SCOPE_DEDICATED)

    assert response["success"] is False
    assert response["error"]["code"] == ERR_NO_GLOBAL_ENTRY
    assert _entries(hass) == []


async def test_dashboard_edits_fahrenheit_and_preserves_celsius_contract(hass: HomeAssistant, ws: MockHAClientWebSocket, global_entry: ConfigEntry) -> None:
    """Fahrenheit requests share the same stored values as clients that use Celsius."""
    hass.config.units = US_CUSTOMARY_SYSTEM
    await ws.send_json_auto_id({"type": WS_GET_CONFIG, "temperature_unit": "system"})
    result = (await ws.receive_json())["result"]
    assert result["temperature_unit"] == "°F"
    assert result["values"]["safety_room_temp"] == 78.8
    assert result["values"]["hysteresis_off"] == 0.54
    field = next(field for field in result["fields"] if field["key"] == "hysteresis_on")
    assert (field["min"], field["max"], field["step"], field["unit"]) == (0, 9, 0.001, "°F")

    command = {"type": WS_SAVE_CONFIG, "temperature_unit": "°F"}
    await ws.send_json_auto_id({**command, "values": {"safety_room_temp": 105, "hysteresis_on": True}})
    refused = (await ws.receive_json())["result"]
    assert refused["errors"] == {"safety_room_temp": ERR_OUT_OF_RANGE, "hysteresis_on": ERR_INVALID_TYPE}
    assert refused["values"]["safety_room_temp"] == 78.8

    await ws.send_json_auto_id({**command, "values": {"safety_room_temp": 104, "hysteresis_on": 1.8}})
    saved = (await ws.receive_json())["result"]
    assert saved["saved"] and saved["values"]["safety_room_temp"] == 104
    assert global_entry.data["safety_room_temp"] == 40
    assert global_entry.data["hysteresis_on"] == 1
    assert (await _get(ws))["result"]["values"]["safety_room_temp"] == 40

    await ws.send_json_auto_id({**command, "values": {"safety_room_temp": 80}})
    assert (await ws.receive_json())["result"]["values"]["safety_room_temp"] == 80
