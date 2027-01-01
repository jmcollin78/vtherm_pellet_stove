"""Constants for the vtherm_pellet_stove integration."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

# ---------------------------------------------------------------------------
# Integration identity
# ---------------------------------------------------------------------------

DOMAIN = "vtherm_pellet_stove"
NAME = "Versatile Thermostat Pellet Stove"
SERVICE_RESET = "reset"
EVENT_SETTINGS_UPDATED = "versatile_thermostat_pellet_settings_event"
DATA_HANDLERS = "handlers"
DATA_LOADED_ENTRIES = "loaded_entries"

#: Name used to register the algorithm factory in VThermAPI.
PROP_FUNCTION_PELLET_REGULATION = "pellet_regulation"

# ---------------------------------------------------------------------------
# Config entry keys
# ---------------------------------------------------------------------------

#: Unique ID of the target VTherm (absent for the global defaults entry).
CONF_TARGET_VTHERM = "target_vtherm_unique_id"

#: Key used to read the proportional function name from a VTherm config entry.
CONF_PROP_FUNCTION = "proportional_function"

# -- Hysteresis (§6.1.1) ----------------------------------------------------

#: Start heating when current_temp ≤ target − hysteresis_on (°C).
CONF_HYSTERESIS_ON = "hysteresis_on"

#: Stop heating when current_temp ≥ target + hysteresis_off (°C).
CONF_HYSTERESIS_OFF = "hysteresis_off"

#: on_percent value sent to the cycle scheduler when the algorithm requests OFF.
CONF_MIN_ON_PERCENT = "min_on_percent"

#: on_percent value sent to the cycle scheduler when the algorithm requests ON.
CONF_MAX_ON_PERCENT = "max_on_percent"

# -- Pellet guard-rails (§6.1.2) --------------------------------------------

#: Minimum burn duration before an OFF is allowed (minutes).
CONF_MIN_ON_DURATION_MIN = "min_on_duration_min"

#: Minimum off duration before a new ignition is allowed (minutes).
CONF_MIN_OFF_DURATION_MIN = "min_off_duration_min"

#: Extra cooldown added on top of min_off_duration_min (minutes).
CONF_COOLDOWN_DURATION_MIN = "cooldown_duration_min"

#: Ambient temperature above which the stove is forced OFF (°C).
CONF_SAFETY_ROOM_TEMP = "safety_room_temp"

# -- Power level control (§6.1.3) -------------------------------------------

#: Enable/disable fan_mode / preset_mode piloting on the underlying climate.
CONF_POWER_CONTROL_ENABLED = "power_control_enabled"

#: HA climate attribute used to set power level: "fan_mode" or "preset_mode".
CONF_POWER_CONTROL_ATTRIBUTE = "power_control_attribute"

#: The two values of :data:`CONF_POWER_CONTROL_ATTRIBUTE`.
POWER_ATTRIBUTE_FAN_MODE = "fan_mode"
POWER_ATTRIBUTE_PRESET_MODE = "preset_mode"

#: Ordered list of power level values (weakest → strongest).
CONF_POWER_LEVELS = "power_levels"

#: Default level index when no slope information is available.
CONF_POWER_DEFAULT_LEVEL_INDEX = "power_default_level_index"

#: Enable temporary boost (max level) after a setpoint increase.
CONF_POWER_BOOST_ENABLED = "power_boost_enabled"

#: Duration of the boost phase (minutes).
CONF_POWER_BOOST_DURATION_MIN = "power_boost_duration_min"

#: Minimum interval between power-level command attempts (minutes).
CONF_POWER_MIN_LEVEL_INTERVAL_MIN = "power_min_level_interval_min"

# ---------------------------------------------------------------------------
# Default option values
# ---------------------------------------------------------------------------

DEFAULT_HYSTERESIS_ON: float = 0.5
DEFAULT_HYSTERESIS_OFF: float = 0.3
DEFAULT_MIN_ON_PERCENT: float = 0.0
DEFAULT_MAX_ON_PERCENT: float = 1.0

DEFAULT_MIN_ON_DURATION_MIN: int = 30
DEFAULT_MIN_OFF_DURATION_MIN: int = 20
DEFAULT_COOLDOWN_DURATION_MIN: int = 5
DEFAULT_SAFETY_ROOM_TEMP: float = 26.0

DEFAULT_POWER_CONTROL_ENABLED: bool = True
DEFAULT_POWER_CONTROL_ATTRIBUTE: str = "fan_mode"
DEFAULT_POWER_LEVELS: list[str] = ["1", "2", "3", "4", "5"]
DEFAULT_POWER_DEFAULT_LEVEL_INDEX: int = 2
DEFAULT_POWER_BOOST_ENABLED: bool = True
DEFAULT_POWER_BOOST_DURATION_MIN: int = 15
DEFAULT_POWER_MIN_LEVEL_INTERVAL_MIN: int = 10

DEFAULT_OPTIONS: dict = {
    CONF_HYSTERESIS_ON: DEFAULT_HYSTERESIS_ON,
    CONF_HYSTERESIS_OFF: DEFAULT_HYSTERESIS_OFF,
    CONF_MIN_ON_PERCENT: DEFAULT_MIN_ON_PERCENT,
    CONF_MAX_ON_PERCENT: DEFAULT_MAX_ON_PERCENT,
    CONF_MIN_ON_DURATION_MIN: DEFAULT_MIN_ON_DURATION_MIN,
    CONF_MIN_OFF_DURATION_MIN: DEFAULT_MIN_OFF_DURATION_MIN,
    CONF_COOLDOWN_DURATION_MIN: DEFAULT_COOLDOWN_DURATION_MIN,
    CONF_SAFETY_ROOM_TEMP: DEFAULT_SAFETY_ROOM_TEMP,
    CONF_POWER_CONTROL_ENABLED: DEFAULT_POWER_CONTROL_ENABLED,
    CONF_POWER_CONTROL_ATTRIBUTE: DEFAULT_POWER_CONTROL_ATTRIBUTE,
    CONF_POWER_LEVELS: DEFAULT_POWER_LEVELS,
    CONF_POWER_DEFAULT_LEVEL_INDEX: DEFAULT_POWER_DEFAULT_LEVEL_INDEX,
    CONF_POWER_BOOST_ENABLED: DEFAULT_POWER_BOOST_ENABLED,
    CONF_POWER_BOOST_DURATION_MIN: DEFAULT_POWER_BOOST_DURATION_MIN,
    CONF_POWER_MIN_LEVEL_INTERVAL_MIN: DEFAULT_POWER_MIN_LEVEL_INTERVAL_MIN,
}

# ---------------------------------------------------------------------------
# VTherm Dashboard integration
# ---------------------------------------------------------------------------

#: Domain of the Versatile Thermostat dashboard integration.
DASHBOARD_DOMAIN = "vtherm_dashboard"

#: Versions of the dashboard this plugin supports.
#:
#: The lower bound carries the ``-0`` pre-release marker so that a beta of the
#: same version is accepted: the dashboard is published as pre-releases before
#: its first stable. The upper bound keeps the plugin on the 0.x contract, whose
#: SDK is the one bundled in the module.
DASHBOARD_VERSION = ">=0.2.0-0,<1.0"

#: URL under which the built UI module is served. The dashboard imports the
#: module from here, so the path is owned by the plugin.
STATIC_URL = f"/{DOMAIN}_static"

#: Folder where the build in ``ui/`` writes the module served by the dashboard.
WWW_DIR = Path(__file__).parent / "www"

#: File name of the committed bundle, relative to :data:`WWW_DIR`.
UI_BUNDLE_NAME = "vtherm-pellet-stove.js"

# -- WebSocket commands ------------------------------------------------------

#: Read the effective values of a card and where they come from.
WS_GET_CONFIG = f"{DOMAIN}/config/get"

#: Write a batch of values to the entry that owns them.
WS_SAVE_CONFIG = f"{DOMAIN}/config/save"

#: Switch a thermostat between the global entry and a dedicated entry.
WS_SET_SCOPE = f"{DOMAIN}/config/scope"

#: Scope values reported by :data:`WS_GET_CONFIG` and accepted by
#: :data:`WS_SET_SCOPE`.
SCOPE_GLOBAL = "global"
SCOPE_DEDICATED = "dedicated"

#: Error code returned in the per-field error map of :data:`WS_SAVE_CONFIG`.
ERR_OUT_OF_RANGE = "out_of_range"
ERR_INVALID_TYPE = "invalid_type"
ERR_UNKNOWN_FIELD = "unknown_field"

#: Error code returned by :data:`WS_SAVE_CONFIG` when no config entry owns the
#: values, so there is nothing to write into.
ERR_NO_CONFIG_ENTRY = "no_config_entry"

#: Error code returned by :data:`WS_SET_SCOPE` when no global entry exists.
ERR_NO_GLOBAL_ENTRY = "no_global_entry"

#: Domain of the thermostat integration whose thermostats the plugin regulates.
THERMOSTAT_DOMAIN = "versatile_thermostat"

# ---------------------------------------------------------------------------
# Shared numeric bounds of the option fields
# ---------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class ConfigField:
    """One option of the plugin, described once for every write path.

    The options form of ``config_flow.py`` and the validation of the WebSocket
    commands both read this table, so a value accepted by the dashboard card is
    also accepted by the form, and the reverse. The field also describes the
    control the dashboard card draws, which is why the unit and the allowed
    options live here rather than in the frontend.
    """

    #: Key of the value in the config entry data.
    key: str
    #: Kind of control: ``number``, ``integer``, ``boolean``, ``select`` or
    #: ``text_list``.
    kind: str
    #: Smallest accepted value, for a numeric field.
    min: float | None = None
    #: Largest accepted value, for a numeric field.
    max: float | None = None
    #: Input step, for a numeric field.
    step: float | None = None
    #: Unit shown after a numeric value.
    unit: str | None = None
    #: Allowed values of a ``select`` field.
    options: tuple[str, ...] = ()

    @property
    def numeric(self) -> bool:
        """Whether the field holds a number."""
        return self.kind in ("number", "integer")


#: The option fields, in display order. One entry per config key, shared by the
#: options form and by the validation of the WebSocket commands.
CONFIG_FIELDS: tuple[ConfigField, ...] = (
    # -- Hysteresis ------------------------------------------------------
    ConfigField(CONF_HYSTERESIS_ON, "number", 0.0, 5.0, 0.01, "°C"),
    ConfigField(CONF_HYSTERESIS_OFF, "number", 0.0, 5.0, 0.01, "°C"),
    ConfigField(CONF_MIN_ON_PERCENT, "number", 0.0, 1.0, 0.01),
    ConfigField(CONF_MAX_ON_PERCENT, "number", 0.0, 1.0, 0.01),
    # -- Pellet guard-rails ----------------------------------------------
    ConfigField(CONF_MIN_ON_DURATION_MIN, "integer", 0, 240, 1, "min"),
    ConfigField(CONF_MIN_OFF_DURATION_MIN, "integer", 0, 240, 1, "min"),
    ConfigField(CONF_COOLDOWN_DURATION_MIN, "integer", 0, 60, 1, "min"),
    ConfigField(CONF_SAFETY_ROOM_TEMP, "number", 15.0, 40.0, 0.1, "°C"),
    # -- Power level control ---------------------------------------------
    ConfigField(CONF_POWER_CONTROL_ENABLED, "boolean"),
    ConfigField(
        CONF_POWER_CONTROL_ATTRIBUTE,
        "select",
        options=(POWER_ATTRIBUTE_FAN_MODE, POWER_ATTRIBUTE_PRESET_MODE),
    ),
    ConfigField(CONF_POWER_LEVELS, "text_list"),
    ConfigField(CONF_POWER_DEFAULT_LEVEL_INDEX, "integer", 0, 10, 1),
    ConfigField(CONF_POWER_BOOST_ENABLED, "boolean"),
    ConfigField(CONF_POWER_BOOST_DURATION_MIN, "integer", 0, 120, 1, "min"),
    ConfigField(CONF_POWER_MIN_LEVEL_INTERVAL_MIN, "integer", 0, 120, 1, "min"),
)

#: The option fields by config key.
CONFIG_FIELD_BY_KEY: dict[str, ConfigField] = {
    field.key: field for field in CONFIG_FIELDS
}

#: The numeric bounds by config key, derived from :data:`CONFIG_FIELDS`.
NUMERIC_BOUNDS: dict[str, tuple[float, float, float | None]] = {
    field.key: (field.min, field.max, field.step)
    for field in CONFIG_FIELDS
    if field.numeric and field.min is not None and field.max is not None
}

# ---------------------------------------------------------------------------
# Internal data keys
# ---------------------------------------------------------------------------

DATA_FACTORY_REGISTERED = "factory_registered"

#: Key in hass.data[DOMAIN] holding the async_add_entities callback for the sensor platform.
DATA_SENSOR_ADD_CB = "sensor_add_entities"
DATA_SENSOR_REGISTERED = "registered_debug_sensor_uids"

#: Prefix for keys in hass.data[DOMAIN] holding live PelletDebugSensor instances,
#: keyed as DATA_DEBUG_SENSORS_PREFIX + vtherm_uid. Sensors are stored here so
#: they can be reused across handler recreations instead of re-registered (which
#: would create duplicate-unique-id collisions on the sensor platform).
DATA_DEBUG_SENSORS_PREFIX = "debug_sensor_"

STORAGE_VERSION = 1
STORAGE_KEY = "vtherm_pellet_stove.{}"
