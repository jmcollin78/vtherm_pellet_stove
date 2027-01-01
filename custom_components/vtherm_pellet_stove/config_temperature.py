"""Temperature units at the configuration UI boundary. Storage uses Celsius."""

from collections.abc import Iterator
from dataclasses import replace
from typing import Any

from homeassistant.const import UnitOfTemperature
from homeassistant.util.unit_conversion import TemperatureConverter, TemperatureDeltaConverter

from .const import (
    CONFIG_FIELDS,
    CONF_HYSTERESIS_OFF,
    CONF_HYSTERESIS_ON,
    CONF_SAFETY_ROOM_TEMP,
    ConfigField,
)

CELSIUS = UnitOfTemperature.CELSIUS
_CONVERTERS = {
    CONF_SAFETY_ROOM_TEMP: TemperatureConverter,
    CONF_HYSTERESIS_ON: TemperatureDeltaConverter,
    CONF_HYSTERESIS_OFF: TemperatureDeltaConverter,
}


def convert_settings(values: dict[str, Any], source: str, target: str) -> dict[str, Any]:
    """Convert only supplied temperature settings, preserving invalid types for validation."""
    converted = dict(values)
    if source != target:
        # Keep extra precision in storage so edits like 80°F round-trip cleanly.
        digits = 12 if target == CELSIUS else 9
        for key, converter in _CONVERTERS.items():
            value = values.get(key)
            if isinstance(value, (int, float)) and not isinstance(value, bool):
                converted[key] = round(converter.convert(value, source, target), digits)
    return converted


def display_fields(unit: str) -> Iterator[ConfigField]:
    """Describe input bounds and increments in the same unit as the displayed values."""
    for field in CONFIG_FIELDS:
        if unit == CELSIUS or field.key not in _CONVERTERS:
            yield field
            continue
        assert field.min is not None and field.max is not None and field.step is not None
        convert = _CONVERTERS[field.key].convert
        yield replace(
            field,
            min=round(convert(field.min, CELSIUS, unit), 12),
            max=round(convert(field.max, CELSIUS, unit), 12),
            # A 0.01°C interval can have three decimal places in °F (0.018°F).
            # Decimal increments also allow entering whole Fahrenheit values.
            step=field.step / 10 if unit == UnitOfTemperature.FAHRENHEIT else field.step,
            unit=unit,
        )
