"""Identity of the pellet debug sensor across the device migration.

The sensor used to live on a device owned by the plugin. It now joins the
thermostat device, so that the dashboard SDK finds it through the entry of the
thermostat, its only discovery path. The migration must keep both the
``unique_id`` and the ``entity_id``: the registry identifies an entity by its
``(domain, platform, unique_id)`` triple, so keeping the ``unique_id`` is what
keeps the ``entity_id``, and therefore the history and the automations.

A thermostat whose device cannot be resolved keeps its sensor: the sensor then
stays on the plugin's own device rather than disappearing.
"""

from __future__ import annotations

import pytest
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from custom_components.vtherm_pellet_stove.const import DOMAIN
from custom_components.vtherm_pellet_stove.sensor import (
    PelletDebugSensor,
    resolve_thermostat_device,
)

VT_DOMAIN = "versatile_thermostat"
UID = "vt-uid-42"


def _plugin_entry(hass):
    """Return the plugin config entry used as owner of the test entities."""
    return hass.config_entries.async_get_entry("plugin-entry")


def _ensure_config_entry(hass, entry_id: str, domain: str) -> None:
    """Register a config entry so that a device may be linked to it."""
    if hass.config_entries.async_get_entry(entry_id) is not None:
        return
    hass.config_entries._entries[entry_id] = ConfigEntry(
        domain=domain,
        data={},
        options={},
        title=entry_id,
        unique_id=entry_id,
        entry_id=entry_id,
        source="user",
        minor_version=1,
        version=1,
        discovery_keys={},
        subentries_data=None,
        state=ConfigEntryState.LOADED,
    )


def _thermostat(hass, *, name: str = "Living room"):
    """Return the minimal thermostat runtime the sensor needs."""

    class _Thermostat:
        unique_id = UID
        hass = None

        @property
        def name(self) -> str:
            return name

    thermostat = _Thermostat()
    thermostat.hass = hass
    return thermostat


def _register_thermostat(hass, *, with_device: bool = True):
    """Register the thermostat climate and, optionally, its device."""
    device_id = None
    if with_device:
        _ensure_config_entry(hass, "vt-entry", VT_DOMAIN)
        device = dr.async_get(hass).async_get_or_create(
            config_entry_id="vt-entry",
            identifiers={(VT_DOMAIN, "config-entry-1")},
            name="Living room thermostat",
            manufacturer="Versatile Thermostat",
            model=VT_DOMAIN,
        )
        device_id = device.id

    er.async_get(hass).async_get_or_create(
        "climate",
        VT_DOMAIN,
        UID,
        suggested_object_id="living_room",
        device_id=device_id,
    )
    return device_id


# ---------------------------------------------------------------------------
# Device resolution
# ---------------------------------------------------------------------------


def test_resolution_finds_the_thermostat_device(hass):
    """The climate unique id leads to the device of the thermostat."""
    device_id = _register_thermostat(hass)
    assert resolve_thermostat_device(hass, UID) is not None
    assert resolve_thermostat_device(hass, UID).id == device_id


def test_resolution_returns_none_for_an_unknown_thermostat(hass):
    """An unregistered thermostat resolves to nothing rather than raising."""
    assert resolve_thermostat_device(hass, "missing") is None


def test_resolution_returns_none_without_device(hass):
    """A climate with no device resolves to nothing."""
    _register_thermostat(hass, with_device=False)
    assert resolve_thermostat_device(hass, UID) is None


# ---------------------------------------------------------------------------
# Sensor identity
# ---------------------------------------------------------------------------


def test_sensor_joins_the_thermostat_device(hass):
    """The sensor is created on the thermostat device when it resolves."""
    device_id = _register_thermostat(hass)
    sensor = PelletDebugSensor(_thermostat(hass))

    assert sensor.device_entry is not None
    assert sensor.device_entry.id == device_id
    assert sensor._attr_device_info is None


def test_sensor_identity_is_unchanged_by_the_device_change(hass):
    """The translation key and the unique id do not depend on the device."""
    device_id = _register_thermostat(hass)
    sensor = PelletDebugSensor(_thermostat(hass))

    assert sensor.unique_id == f"{DOMAIN}_{UID}_debug"
    assert sensor.translation_key == "pellet_debug"
    assert sensor.device_entry.id != f"{DOMAIN}_{UID}"


def test_sensor_falls_back_when_the_device_is_unknown(hass):
    """Without a resolvable device the sensor stays on the plugin's own device."""
    _register_thermostat(hass, with_device=False)
    sensor = PelletDebugSensor(_thermostat(hass))

    assert sensor.device_entry is None
    assert sensor.unique_id == f"{DOMAIN}_{UID}_debug"
    assert sensor.translation_key == "pellet_debug"
    assert sensor.device_info is not None
    assert sensor.device_info["identifiers"] == {(DOMAIN, f"{DOMAIN}_{UID}")}
    assert sensor.device_info["model"] == "Pellet Regulation"


def test_sensor_falls_back_for_an_unregistered_thermostat(hass):
    """A thermostat that is not in the registry still gets its sensor."""
    sensor = PelletDebugSensor(_thermostat(hass))
    assert sensor.device_info is not None
    assert sensor.device_info["manufacturer"] == "VTherm Pellet Stove"


# ---------------------------------------------------------------------------
# Migration of an existing installation
# ---------------------------------------------------------------------------


def test_migration_keeps_the_entity_id_of_a_registered_sensor(hass):
    """The registry keeps entity_id and unique_id when only the device changes.

    The sensor of the previous version is registered on the plugin device. The
    new release creates the same ``(domain, platform, unique_id)`` on another
    device: the registry identifies the entity by that triple, so the entity id
    survives and only the device link is updated.
    """
    _ensure_config_entry(hass, "plugin-entry", DOMAIN)
    plugin_device = dr.async_get(hass).async_get_or_create(
        config_entry_id="plugin-entry",
        identifiers={(DOMAIN, f"{DOMAIN}_{UID}")},
        name="Pellet Stove — Living room",
        manufacturer="VTherm Pellet Stove",
        model="Pellet Regulation",
    )
    registry = er.async_get(hass)
    before = registry.async_get_or_create(
        "sensor",
        DOMAIN,
        f"{DOMAIN}_{UID}_debug",
        suggested_object_id="living_room_pellet_regulation_debug",
        config_entry=_plugin_entry(hass),
        device_id=plugin_device.id,
        has_entity_name=True,
        translation_key="pellet_debug",
    )

    thermostat_device_id = _register_thermostat(hass)
    sensor = PelletDebugSensor(_thermostat(hass))
    assert sensor.device_entry.id == thermostat_device_id

    after = registry.async_get_or_create(
        "sensor",
        DOMAIN,
        sensor.unique_id,
        suggested_object_id="living_room_pellet_regulation_debug",
        config_entry=_plugin_entry(hass),
        device_id=sensor.device_entry.id,
        has_entity_name=True,
        translation_key="pellet_debug",
    )

    assert after.entity_id == before.entity_id
    assert after.unique_id == before.unique_id
    assert after.id == before.id
    assert after.device_id == thermostat_device_id
    assert after.device_id != plugin_device.id


def test_a_second_sensor_does_not_duplicate_the_entity(hass):
    """Rebuilding the sensor for the same thermostat reuses the same entry."""
    _register_thermostat(hass)
    registry = er.async_get(hass)

    first = PelletDebugSensor(_thermostat(hass))
    created = registry.async_get_or_create(
        "sensor",
        DOMAIN,
        first.unique_id,
        suggested_object_id="living_room_pellet_regulation_debug",
        config_entry=_plugin_entry(hass),
        device_id=first.device_entry.id,
        has_entity_name=True,
        translation_key="pellet_debug",
    )
    second = PelletDebugSensor(_thermostat(hass))
    again = registry.async_get_or_create(
        "sensor",
        DOMAIN,
        second.unique_id,
        suggested_object_id="living_room_pellet_regulation_debug",
        config_entry=_plugin_entry(hass),
        device_id=second.device_entry.id,
        has_entity_name=True,
        translation_key="pellet_debug",
    )

    assert again.entity_id == created.entity_id
    sensors = [
        entry
        for entry in registry.entities.get_entries_for_device_id(
            second.device_entry.id
        )
        if entry.domain == "sensor"
    ]
    assert len(sensors) == 1


@pytest.mark.parametrize("with_device", [True, False])
def test_the_sensor_is_always_published(hass, with_device):
    """Neither branch omits the sensor: only the device it joins changes."""
    _register_thermostat(hass, with_device=with_device)
    sensor = PelletDebugSensor(_thermostat(hass))
    assert sensor.native_value == "unknown"
    assert sensor.entity_category is not None
