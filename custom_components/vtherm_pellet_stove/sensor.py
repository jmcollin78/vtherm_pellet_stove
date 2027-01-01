"""Entité capteur de débogage pour vtherm_pellet_stove.

Expose l'état interne du ``PelletRegulationController`` sous forme d'une
entité ``sensor`` de diagnostic, mise à jour à chaque cycle de régulation.

Phases exposées comme valeur d'état : ``off``, ``igniting``, ``burning``,
``cooldown``.
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import TYPE_CHECKING, Any

from homeassistant.components.sensor import SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from vtherm_api.log_collector import get_vtherm_logger

from .const import (
    DATA_HANDLERS,
    DATA_SENSOR_ADD_CB,
    DATA_SENSOR_REGISTERED,
    DOMAIN,
    THERMOSTAT_DOMAIN,
)

if TYPE_CHECKING:
    from vtherm_api.interfaces import InterfaceThermostatRuntime
    from .pellet.controller import PelletRegulationController

_LOGGER = get_vtherm_logger(__name__)


def resolve_thermostat_device(
    hass: HomeAssistant, vtherm_unique_id: str
) -> dr.DeviceEntry | None:
    """Return the device of the thermostat identified by ``vtherm_unique_id``.

    The lookup goes through the ``climate`` entity of the thermostat: its unique
    id is the thermostat unique id, and the registry entry names its device. The
    unique id is the stable reference, so a renamed entity is still followed.

    Returns:
        The thermostat device, or ``None`` when the thermostat, its entity entry
        or its device is not registered yet.
    """
    registry = er.async_get(hass)
    # A registry that is not loaded yet (a startup phase, or a stand-in in a
    # test) does not resolve: the caller falls back instead of failing.
    if getattr(registry, "entities", None) is None:
        return None
    entity_id = registry.async_get_entity_id(
        "climate", THERMOSTAT_DOMAIN, vtherm_unique_id
    )
    if entity_id is None:
        return None
    entry = registry.async_get(entity_id)
    if entry is None or entry.device_id is None:
        return None
    devices = dr.async_get(hass)
    if getattr(devices, "devices", None) is None:
        return None
    return devices.async_get(entry.device_id)


# ---------------------------------------------------------------------------
# HA platform setup
# ---------------------------------------------------------------------------


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Enregistre le callback ``async_add_entities`` pour création dynamique.

    Les entités capteur ne sont pas créées ici mais depuis le handler au
    moment où un VTherm utilisant ``pellet_regulation`` démarre.
    """
    del entry
    domain_data = hass.data.setdefault(DOMAIN, {})
    domain_data[DATA_SENSOR_ADD_CB] = async_add_entities

    # Ajouter les capteurs en attente (handlers démarrés avant le setup)
    pending: list[PelletDebugSensor] = domain_data.pop("pending_sensors", [])
    if pending:
        _LOGGER.debug("%d pending pellet debug sensor(s) registered", len(pending))
        async_add_entities(pending, update_before_add=True)
        domain_data.setdefault(DATA_SENSOR_REGISTERED, set()).update(
            sensor.vtherm_unique_id or DOMAIN for sensor in pending
        )

    for handler in domain_data.get(DATA_HANDLERS, {}).values():
        handler.attach_debug_sensor()


# ---------------------------------------------------------------------------
# Sensor entity
# ---------------------------------------------------------------------------


class PelletDebugSensor(SensorEntity):
    """Capteur de débogage exposant l'état interne de la régulation pellet.

    Utilisé par le ``PelletRegulationHandler`` pour transmettre l'état du
    ``PelletRegulationController`` à Home Assistant sous forme d'une entité
    persistée dans le registre.
    """

    _attr_should_poll = False
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_translation_key = "pellet_debug"
    _attr_has_entity_name = True

    def __init__(
        self,
        thermostat: "InterfaceThermostatRuntime",
    ) -> None:
        self._thermostat = thermostat
        self._phase: str = "unknown"
        self._attributes: dict[str, Any] = {}

        vtherm_uid = thermostat.unique_id
        self._attr_unique_id = f"{DOMAIN}_{vtherm_uid}_debug"

        # The sensor joins the thermostat device so that the dashboard SDK finds
        # it through the entry of the thermostat, its only discovery path. The
        # unique id and the translation key are kept, so the registry keeps the
        # existing entity id across the migration; only the device and the
        # displayed name change.
        hass = thermostat.hass
        device = (
            resolve_thermostat_device(hass, vtherm_uid) if hass is not None else None
        )
        if device is not None:
            self.device_entry = device
            self._attr_device_info = None
        else:
            # Fallback: a thermostat that has no device yet must not lose its
            # sensor. The sensor is created on the plugin's own device and stays
            # there until the device is resolved again.
            self._attr_device_info = DeviceInfo(
                identifiers={(DOMAIN, f"{DOMAIN}_{vtherm_uid}")},
                name=f"Pellet Stove — {thermostat.name}",
                manufacturer="VTherm Pellet Stove",
                model="Pellet Regulation",
            )

    @property
    def vtherm_unique_id(self) -> str | None:
        """Return the associated VTherm unique ID for lifecycle bookkeeping."""
        return self._thermostat.unique_id

    # ------------------------------------------------------------------
    # Mise à jour depuis le handler
    # ------------------------------------------------------------------

    def update_from_controller(
        self,
        controller: "PelletRegulationController",
        now: datetime | None = None,
        *,
        power_commands: dict[str, tuple[str, int | None]] | None = None,
        power_target_count: int = 0,
    ) -> None:
        """Met à jour l'état du capteur à partir du contrôleur.

        Appelé par le handler après chaque appel à ``calculate()``.
        Déclenche ``async_write_ha_state()`` si l'entité est déjà liée à HA.
        """
        if now is None:
            now = datetime.now(timezone.utc)

        attrs = controller.get_debug_attributes(now)
        attrs["requested_level"] = attrs["current_level"]
        attrs["requested_level_index"] = attrs["current_level_index"]
        commands = power_commands or {}
        accepted = list(commands.values())
        common = (
            accepted[0]
            if accepted
            and len(accepted) == power_target_count
            and all(item == accepted[0] for item in accepted)
            else None
        )
        attrs["current_level"] = common[0] if common else None
        attrs["current_level_index"] = common[1] if common else None
        attrs["power_commands"] = {
            entity_id: {"value": value, "index": index}
            for entity_id, (value, index) in commands.items()
        }
        self._phase = attrs.get("phase", "unknown")
        self._attributes = attrs

        if self.hass is not None:
            self.async_write_ha_state()

    # ------------------------------------------------------------------
    # SensorEntity contract
    # ------------------------------------------------------------------

    @property
    def native_value(self) -> str:
        """Phase courante du poêle."""
        return self._phase

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Attributs de débogage complets."""
        return dict(self._attributes)
