"""Reading and writing the effective Pellet Stove configuration.

The integration has two ways of writing the same configuration:

- the Home Assistant options form, which edits one config entry at a time;
- the dashboard cards, which do not persist a third-party configuration and
  therefore cannot use the dashboard draft: they send a batch of values to the
  integration through the WebSocket commands of :mod:`websocket_api`.

This module is the single place that knows how a thermostat resolves its
effective values, where those values come from, and how a batch is validated. It
reads and writes the config entries, so both write paths end in the same storage
the regulation already reads, and the bounds it validates against come from
:data:`const.CONFIG_FIELDS`, which the options form also consumes.

Semantics, unchanged from the regulation and not redefined here: a dedicated
entry is complete and replaces the global entry entirely. There is no partial
inheritance.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from homeassistant.config_entries import ConfigEntry
from vtherm_api.log_collector import get_vtherm_logger

from .const import (
    CONFIG_FIELD_BY_KEY,
    DEFAULT_OPTIONS,
    DOMAIN,
    ERR_INVALID_TYPE,
    ERR_NO_GLOBAL_ENTRY,
    ERR_OUT_OF_RANGE,
    ERR_UNKNOWN_FIELD,
    SCOPE_DEDICATED,
    SCOPE_GLOBAL,
    CONF_TARGET_VTHERM,
)

_LOGGER = get_vtherm_logger(__name__)

#: Title of a dedicated entry, built from the thermostat name it targets.
DEDICATED_TITLE = "Pellet Stove — {name}"


@dataclass(frozen=True, slots=True)
class EffectiveConfig:
    """The values a thermostat runs with, and where they come from.

    Attributes:
        values: The effective values, defaults filled in.
        scope: :data:`const.SCOPE_DEDICATED` when a dedicated entry owns the
            values, :data:`const.SCOPE_GLOBAL` otherwise.
        entry_id: The id of the entry that owns the values, or ``None`` when no
            entry exists at all and the values are the schema defaults.
    """

    values: dict[str, Any]
    scope: str
    entry_id: str | None

    @property
    def has_entry(self) -> bool:
        """Whether a config entry owns the values."""
        return self.entry_id is not None


class ConfigStoreError(Exception):
    """A refused operation, carrying a stable code the frontend translates.

    The code is one of the ``ERR_*`` constants of :mod:`const`. The message is
    English, for the logs and the WebSocket close message; the cards translate
    the code into the language of the dashboard.
    """

    def __init__(self, code: str, message: str, *, name: str | None = None) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.name = name


# ---------------------------------------------------------------------------
# Entry lookup
# ---------------------------------------------------------------------------


def _is_global_entry(entry: ConfigEntry) -> bool:
    """Return True for the installation-wide defaults entry."""
    return entry.data.get(CONF_TARGET_VTHERM) is None and entry.unique_id == DOMAIN


def _find_entries(
    hass: Any, vtherm_uid: str | None
) -> tuple[ConfigEntry | None, ConfigEntry | None]:
    """Return the global entry and the entry dedicated to ``vtherm_uid``."""
    global_entry: ConfigEntry | None = None
    per_entry: ConfigEntry | None = None
    for entry in hass.config_entries.async_entries(DOMAIN):
        target = entry.data.get(CONF_TARGET_VTHERM)
        if target is None and _is_global_entry(entry):
            global_entry = entry
        elif vtherm_uid is not None and target == vtherm_uid:
            per_entry = entry
    return global_entry, per_entry


def get_global_entry(hass: Any) -> ConfigEntry | None:
    """Return the installation-wide defaults entry, when it exists."""
    global_entry, _ = _find_entries(hass, None)
    return global_entry


def get_dedicated_entry(hass: Any, vtherm_uid: str) -> ConfigEntry | None:
    """Return the entry dedicated to one thermostat, when it exists."""
    _, per_entry = _find_entries(hass, vtherm_uid)
    return per_entry


def resolve_effective(hass: Any, vtherm_uid: str | None) -> EffectiveConfig:
    """Resolve the effective values of a thermostat and their provenance.

    The resolution is the one the regulation already applies: the dedicated
    entry when it exists, the global entry otherwise, the schema defaults when
    neither exists. The result is never empty, so a card can always draw the
    values the regulation would use.
    """
    values: dict[str, Any] = dict(DEFAULT_OPTIONS)
    scope = SCOPE_GLOBAL
    entry_id: str | None = None

    global_entry, per_entry = _find_entries(hass, vtherm_uid)
    selected = per_entry or global_entry
    if selected is not None:
        stored = dict(selected.options or selected.data)
        # Only the declared fields are values: an entry also carries the target
        # unique id, which is not a setting and must not reach a card as one.
        values.update(
            {key: value for key, value in stored.items() if key in CONFIG_FIELD_BY_KEY}
        )
        entry_id = selected.entry_id
        scope = SCOPE_DEDICATED if per_entry is not None else SCOPE_GLOBAL

    return EffectiveConfig(values=values, scope=scope, entry_id=entry_id)


# ---------------------------------------------------------------------------
# Validation
# ---------------------------------------------------------------------------


def validate_values(changes: dict[str, Any]) -> dict[str, str]:
    """Validate a batch of values against the shared field table.

    Every faulty field is reported, not just the first one: the card shows the
    error at the faulty field, so a batch with two bad values must name both.

    Args:
        changes: The values to validate, by config key.

    Returns:
        An error code by config key, empty when every value is accepted.
    """
    errors: dict[str, str] = {}
    for key, value in changes.items():
        field = CONFIG_FIELD_BY_KEY.get(key)
        if field is None:
            errors[key] = ERR_UNKNOWN_FIELD
            continue
        if not _value_matches_field(field, value):
            errors[key] = ERR_INVALID_TYPE
            continue
        if field.numeric:
            assert field.min is not None and field.max is not None
            if not field.min <= float(value) <= field.max:
                errors[key] = ERR_OUT_OF_RANGE
        elif field.kind == "select" and value not in field.options:
            errors[key] = ERR_OUT_OF_RANGE
    return errors


def _value_matches_field(field: Any, value: Any) -> bool:
    """Return True when ``value`` has the type the field holds."""
    if field.kind == "boolean":
        return isinstance(value, bool)
    if field.kind == "integer":
        return isinstance(value, int) and not isinstance(value, bool)
    if field.kind == "number":
        return isinstance(value, (int, float)) and not isinstance(value, bool)
    if field.kind in ("select", "text"):
        return isinstance(value, str)
    if field.kind == "text_list":
        return isinstance(value, (list, tuple)) and all(
            isinstance(item, str) for item in value
        )
    return True


# ---------------------------------------------------------------------------
# Writes
# ---------------------------------------------------------------------------


def build_entry_data(effective: dict[str, Any], target: str | None) -> dict[str, Any]:
    """Build the data of a new entry from effective values.

    Only the declared fields are copied: a stray key read from an older entry
    must not be carried into a new one. The target unique id is added for a
    dedicated entry and omitted for the global entry.
    """
    data: dict[str, Any] = {
        key: value
        for key, value in effective.items()
        if key in CONFIG_FIELD_BY_KEY
    }
    if target is not None:
        data[CONF_TARGET_VTHERM] = target
    return data


def make_dedicated_entry(
    hass: Any,
    vtherm_uid: str,
    title: str,
) -> ConfigEntry:
    """Build a dedicated entry seeded with the current effective values.

    The entry is built here and added by the caller, so that the caller controls
    when the thermostat reloads. The global entry must exist: without it there is
    nothing to personalise, and creating an empty entry would silently change the
    regulation of an installation that never configured one.

    Raises:
        ConfigStoreError: ``no_global_entry`` when the global entry is absent.
    """
    global_entry = get_global_entry(hass)
    if global_entry is None:
        raise ConfigStoreError(
            ERR_NO_GLOBAL_ENTRY,
            "Cannot create a dedicated entry without a global defaults entry",
        )

    effective = resolve_effective(hass, vtherm_uid)
    return _new_entry(
        hass,
        data=build_entry_data(effective.values, vtherm_uid),
        title=DEDICATED_TITLE.format(name=title),
        unique_id=f"{DOMAIN}-{vtherm_uid}",
    )


def _new_entry(
    hass: Any,
    *,
    data: dict[str, Any],
    title: str,
    unique_id: str,
) -> ConfigEntry:
    """Build a config entry of this integration, ready to be added."""
    return ConfigEntry(
        domain=DOMAIN,
        data=data,
        options={},
        title=title,
        unique_id=unique_id,
        source="user",
        minor_version=1,
        version=1,
        discovery_keys={},
        subentries_data=None,
    )


def apply_values(hass: Any, entry: ConfigEntry, changes: dict[str, Any]) -> None:
    """Write a validated batch into an entry's data.

    The write goes into ``data`` and clears ``options``, which is the shape the
    reconfigure step of the options flow already produces: the regulation reads
    ``entry.options or entry.data``, so leaving a stale ``options`` mapping would
    hide the new values.
    """
    new_data = {**entry.data, **changes}
    hass.config_entries.async_update_entry(entry, data=new_data, options={})


async def async_create_dedicated_entry(
    hass: Any,
    vtherm_uid: str,
    title: str,
) -> ConfigEntry:
    """Create and add the dedicated entry of a thermostat.

    The entry is seeded with the current effective values, so that the first
    regulation cycle after the switch produces the same behaviour as the last
    cycle before it: personalising a thermostat must not change how it runs until
    the user edits a value.

    Raises:
        ConfigStoreError: ``no_global_entry`` when the global entry is absent.
    """
    existing = get_dedicated_entry(hass, vtherm_uid)
    if existing is not None:
        return existing

    entry = make_dedicated_entry(hass, vtherm_uid, title)
    await hass.config_entries.async_add(entry)
    _LOGGER.debug("%s - dedicated entry created for %s", DOMAIN, vtherm_uid)
    return entry


async def async_remove_dedicated_entry(hass: Any, vtherm_uid: str) -> bool:
    """Remove the dedicated entry of a thermostat, returning to the global one.

    Returns:
        True when an entry was removed, False when the thermostat had none.
    """
    entry = get_dedicated_entry(hass, vtherm_uid)
    if entry is None:
        return False
    await hass.config_entries.async_remove(entry.entry_id)
    _LOGGER.debug("%s - dedicated entry removed for %s", DOMAIN, vtherm_uid)
    return True
