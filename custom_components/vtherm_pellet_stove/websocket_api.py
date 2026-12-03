"""WebSocket commands serving the dashboard cards.

The dashboard does not persist the configuration of a third-party plugin and
does not hand any value to an external contribution, so the cards of this plugin
read and write through these commands:

- :data:`const.WS_GET_CONFIG` returns the values a thermostat actually runs with,
  the fields the card draws, and where the values come from;
- :data:`const.WS_SAVE_CONFIG` writes a batch of values and reports every faulty
  field, so the card shows the error next to the field;
- :data:`const.WS_SET_SCOPE` switches a thermostat between the global entry and
  a dedicated entry, with an immediate effect.

All three are reserved to administrators: they write the configuration of every
pellet thermostat of the installation.

The commands never hold the semantics of the configuration themselves: they
resolve, validate and write through :mod:`config_store`, and they describe the
fields from :data:`const.CONFIG_FIELDS`, which the options form also consumes.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.websocket_api.connection import ActiveConnection
from homeassistant.components.websocket_api.decorators import (
    async_response,
    require_admin,
    websocket_command,
)
from homeassistant.const import UnitOfTemperature
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv, entity_registry as er
from vtherm_api.log_collector import get_vtherm_logger

from . import config_store
from .config_store import ConfigStoreError, EffectiveConfig
from .config_temperature import CELSIUS, convert_settings, display_fields
from .const import (
    DATA_HANDLERS,
    DOMAIN,
    ERR_NO_CONFIG_ENTRY,
    SCOPE_DEDICATED,
    SCOPE_GLOBAL,
    THERMOSTAT_DOMAIN,
    WS_GET_CONFIG,
    WS_SAVE_CONFIG,
    WS_SET_SCOPE,
    ConfigField,
)

_LOGGER = get_vtherm_logger(__name__)

#: Field of a command naming the thermostat, absent for the global entry.
ATTR_THERMOSTAT = "thermostat"

#: Field of :data:`const.WS_SAVE_CONFIG` holding the values to write.
ATTR_VALUES = "values"
ATTR_TEMPERATURE_UNIT = "temperature_unit"

#: Field of :data:`const.WS_SET_SCOPE` holding the requested scope.
ATTR_SCOPE = "scope"


# ---------------------------------------------------------------------------
# Serialisation
# ---------------------------------------------------------------------------


def _field_payload(field: ConfigField) -> dict[str, Any]:
    """Describe one config field for the card, which draws it from this.

    The card carries no copy of the field table: the keys, the bounds, the unit
    and the allowed options all come from here, so a change of bounds in
    :mod:`const` reaches the card without a rebuild of the bundle.
    """
    payload: dict[str, Any] = {"key": field.key, "kind": field.kind}
    if field.numeric:
        payload["min"] = field.min
        payload["max"] = field.max
        payload["step"] = field.step
    if field.unit is not None:
        payload["unit"] = field.unit
    if field.options:
        payload["options"] = list(field.options)
    return payload


def _config_payload(effective: EffectiveConfig, thermostat: str | None, unit: str) -> dict[str, Any]:
    """Build the answer shared by the three commands."""
    return {
        "thermostat": thermostat,
        "scope": effective.scope,
        "entry_id": effective.entry_id,
        ATTR_TEMPERATURE_UNIT: unit,
        "values": convert_settings(effective.values, CELSIUS, unit),
        "fields": [_field_payload(field) for field in display_fields(unit)],
    }


def _read_config(hass: HomeAssistant, msg: dict[str, Any]) -> dict[str, Any]:
    """Read settings in the requested unit after a lookup or a scope change."""
    thermostat = msg.get(ATTR_THERMOSTAT)
    unit = msg[ATTR_TEMPERATURE_UNIT]
    if unit == "system":
        unit = hass.config.units.temperature_unit
    effective = config_store.resolve_effective(hass, thermostat)
    return _config_payload(effective, thermostat, unit)


def resolve_thermostat_name(hass: HomeAssistant, vtherm_uid: str) -> str:
    """Return the displayed name of a thermostat, for a dedicated entry title.

    The lookup goes through the ``climate`` entity of the thermostat, the same
    stable reference the debug sensor uses. A thermostat whose entity is not
    registered yet is named by its unique id rather than left unnamed.
    """
    registry = er.async_get(hass)
    if getattr(registry, "entities", None) is not None:
        entity_id = registry.async_get_entity_id(
            "climate", THERMOSTAT_DOMAIN, vtherm_uid
        )
        if entity_id is not None:
            state = hass.states.get(entity_id)
            name = state.name if state is not None else None
            if name:
                return name
    return vtherm_uid


# ---------------------------------------------------------------------------
# Commands
# ---------------------------------------------------------------------------


@require_admin
@websocket_command(
    {
        vol.Required("type"): WS_GET_CONFIG,
        vol.Optional(ATTR_TEMPERATURE_UNIT, default=CELSIUS): vol.In([*UnitOfTemperature, "system"]),
        vol.Optional(ATTR_THERMOSTAT): vol.Any(None, cv.string),
    }
)
@callback
def ws_get_config(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return the effective values of a card and where they come from."""
    connection.send_result(msg["id"], _read_config(hass, msg))


@require_admin
@websocket_command(
    {
        vol.Required("type"): WS_SAVE_CONFIG,
        vol.Optional(ATTR_TEMPERATURE_UNIT, default=CELSIUS): vol.In(list(UnitOfTemperature)),
        vol.Optional(ATTR_THERMOSTAT): vol.Any(None, cv.string),
        vol.Required(ATTR_VALUES): dict,
    }
)
@async_response
async def ws_save_config(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Write a batch of values, reporting every faulty field.

    A refused batch is answered with a result carrying an ``errors`` map and
    ``saved: false``, not with an error message: an error message holds a single
    text, which the card cannot place at the field it belongs to. The answer
    also carries the current state, so a card that drifted is redrawn from what
    the regulation really uses.
    """
    thermostat = msg.get(ATTR_THERMOSTAT)
    unit = msg[ATTR_TEMPERATURE_UNIT]
    changes = convert_settings(msg[ATTR_VALUES], unit, CELSIUS)

    errors = config_store.validate_values(changes)
    if errors:
        effective = config_store.resolve_effective(hass, thermostat)
        connection.send_result(
            msg["id"],
            {**_config_payload(effective, thermostat, unit), "errors": errors, "saved": False},
        )
        return

    effective = config_store.resolve_effective(hass, thermostat)
    entry = _entry_of(hass, effective)
    if entry is None:
        # The card translates the code; this text only reaches a developer
        # reading the WebSocket traffic or the logs.
        connection.send_error(
            msg["id"],
            ERR_NO_CONFIG_ENTRY,
            "No configuration entry owns the settings of this thermostat",
        )
        return

    config_store.apply_values(hass, entry, changes)
    effective = config_store.resolve_effective(hass, thermostat)
    connection.send_result(
        msg["id"],
        {**_config_payload(effective, thermostat, unit), "errors": {}, "saved": True},
    )


@require_admin
@websocket_command(
    {
        vol.Required("type"): WS_SET_SCOPE,
        vol.Optional(ATTR_TEMPERATURE_UNIT, default=CELSIUS): vol.In([*UnitOfTemperature, "system"]),
        vol.Required(ATTR_THERMOSTAT): cv.string,
        vol.Required(ATTR_SCOPE): vol.In([SCOPE_GLOBAL, SCOPE_DEDICATED]),
    }
)
@async_response
async def ws_set_scope(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Switch a thermostat to a dedicated entry, or back to the global one.

    The change takes effect immediately and does not wait for the card's save
    action: it creates or removes a config entry, a structural change the card's
    draft must not be able to undo. Creating the entry copies the current
    effective values, so the regulation runs the same way after the switch until
    a value is edited.
    """
    thermostat = msg[ATTR_THERMOSTAT]
    scope = msg[ATTR_SCOPE]

    if scope == SCOPE_DEDICATED:
        try:
            await config_store.async_create_dedicated_entry(
                hass, thermostat, resolve_thermostat_name(hass, thermostat)
            )
        except ConfigStoreError as err:
            connection.send_error(msg["id"], err.code, err.message)
            return
    elif await config_store.async_remove_dedicated_entry(hass, thermostat):
        await _apply_to_thermostat(hass, thermostat)

    connection.send_result(msg["id"], _read_config(hass, msg))


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _entry_of(hass: HomeAssistant, effective: EffectiveConfig):
    """Return the config entry that owns the effective values, if any."""
    entry_id = effective.entry_id
    if entry_id is None:
        return None
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.entry_id == entry_id:
            return entry
    return None


async def _apply_to_thermostat(hass: HomeAssistant, vtherm_uid: str) -> bool:
    """Re-apply the effective settings to one live handler."""
    handlers = hass.data.get(DOMAIN, {}).get(DATA_HANDLERS, {})
    handler = handlers.get(vtherm_uid)
    if handler is None:
        return False
    try:
        return await handler.async_update_options()
    except Exception as err:  # pylint: disable=broad-except
        _LOGGER.warning(
            "Could not apply Pellet Stove settings to handler %s: %s", vtherm_uid, err
        )
        return False


# ---------------------------------------------------------------------------
# Registration
# ---------------------------------------------------------------------------


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    """Register the three commands of the integration.

    Registration is idempotent: a reload of a config entry does not register
    them twice, and a second registration replaces the first. The registry lives
    in ``hass.data`` and is shared with the WebSocket API component, so
    registering before or after that component starts makes no difference.
    """
    websocket_api.async_register_command(hass, ws_get_config)
    websocket_api.async_register_command(hass, ws_save_config)
    websocket_api.async_register_command(hass, ws_set_scope)


async def async_setup_commands(hass: HomeAssistant) -> None:
    """Set up the WebSocket API component, then register the commands.

    A Home Assistant instance started normally has the component loaded before
    any custom integration, but a test or a minimal configuration may not. Set
    it up explicitly so the commands are always registered in the registry the
    component serves.
    """
    await async_setup_component(hass, "websocket_api", {})
    async_register_commands(hass)


@callback
def async_unregister_commands(hass: HomeAssistant) -> None:
    """Remove the commands, so a reloaded integration registers them afresh."""
    handlers: dict[str, Any] = hass.data.get(websocket_api.const.DOMAIN, {})
    for command in (WS_GET_CONFIG, WS_SAVE_CONFIG, WS_SET_SCOPE):
        handlers.pop(command, None)
