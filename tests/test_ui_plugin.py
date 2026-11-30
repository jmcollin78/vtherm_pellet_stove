"""Declaration of the UI plugin to the dashboard.

The dashboard is an optional companion. When it is present the integration
serves its JavaScript module from its own static path and declares it to the
dashboard registry, with a supported-version range and a cache-busting version.
When it is absent nothing is served, nothing is declared, and no error nor
warning is logged: a missing dashboard must leave no trace anywhere.

The tests cover both situations, the withdrawal on unload, and the shape of the
declaration the dashboard reads.
"""

from __future__ import annotations

import pytest
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.setup import async_setup_component
from vtherm_api.vtherm_api import VThermAPI

from custom_components.vtherm_pellet_stove import (
    _VERSION,
    _async_register_ui_plugin,
    _async_unregister_ui_plugin,
    _dashboard_is_loaded,
    _manifest_version,
    async_setup,
)
from custom_components.vtherm_pellet_stove.const import (
    CONF_TARGET_VTHERM,
    DASHBOARD_DOMAIN,
    DASHBOARD_VERSION,
    DEFAULT_OPTIONS,
    DOMAIN,
    STATIC_URL,
    UI_BUNDLE_NAME,
)

VT_DOMAIN = "versatile_thermostat"


@pytest.fixture(name="api")
def api_fixture(hass):
    """The shared VTherm API, which owns the UI plugin registry."""
    return VThermAPI.get_vtherm_api(hass)


@pytest.fixture(name="with_dashboard")
def with_dashboard_fixture(hass):
    """Pretend the dashboard is loaded in this instance."""
    hass.config.components.add(DASHBOARD_DOMAIN)
    return hass


@pytest.fixture(autouse=True)
async def http_ready(hass, enable_custom_integrations):
    """Give the instance a real HTTP server, which serves the module.

    The static path of the module is served by the HTTP component: without it
    there is nowhere to register the module, which is the situation of an
    instance that never starts its web server. The dashboard, by construction,
    implies one.
    """
    assert await async_setup_component(hass, "http", {})
    return hass


def _add_entry(hass, *, target: str | None = None) -> ConfigEntry:
    """Add the global entry of this integration."""
    entry = ConfigEntry(
        domain=DOMAIN,
        data={**DEFAULT_OPTIONS, **({CONF_TARGET_VTHERM: target} if target else {})},
        options={},
        title="Pellet Stove — defaults",
        unique_id=DOMAIN if target is None else f"{DOMAIN}-{target}",
        source="user",
        minor_version=1,
        version=1,
        discovery_keys={},
        subentries_data=None,
        state=ConfigEntryState.LOADED,
    )
    hass.config_entries._entries[entry.entry_id] = entry
    return entry


# ---------------------------------------------------------------------------
# Version and presence
# ---------------------------------------------------------------------------


def test_manifest_version_is_read_from_the_shipped_manifest():
    """The version of the module URL comes from the manifest, not a constant."""
    assert _manifest_version() == "2.0.0"
    assert _VERSION == _manifest_version()


async def test_dashboard_absence_is_reported(hass):
    """``_dashboard_is_loaded`` follows the loaded components."""
    assert _dashboard_is_loaded(hass) is False
    hass.config.components.add(DASHBOARD_DOMAIN)
    assert _dashboard_is_loaded(hass) is True


# ---------------------------------------------------------------------------
# Registration
# ---------------------------------------------------------------------------


async def test_plugin_is_declared_when_the_dashboard_is_loaded(
    hass, with_dashboard, api
):
    """The module is declared with a version range and a local static URL."""
    await _async_register_ui_plugin(hass)

    plugins = {plugin.id: plugin for plugin in api.get_ui_plugins()}
    assert DOMAIN in plugins
    declaration = plugins[DOMAIN]
    assert declaration.dashboard_version == DASHBOARD_VERSION
    assert declaration.js_url.startswith(f"{STATIC_URL}/{UI_BUNDLE_NAME}")
    assert f"?v={_VERSION}" in declaration.js_url


async def test_nothing_is_declared_without_the_dashboard(hass, api):
    """Without the dashboard the registry stays empty and nothing raises."""
    await _async_register_ui_plugin(hass)

    assert api.get_ui_plugins() == []


async def test_nothing_is_declared_when_the_dashboard_is_absent_from_startup(
    hass, api, caplog
):
    """A missing dashboard logs neither an error nor a warning."""
    with caplog.at_level("DEBUG"):
        assert await async_setup(hass, {}) is True

    assert api.get_ui_plugins() == []
    assert caplog.records == []


async def test_registration_is_idempotent(hass, with_dashboard, api):
    """Registering twice keeps a single declaration."""
    await _async_register_ui_plugin(hass)
    await _async_register_ui_plugin(hass)

    assert [plugin.id for plugin in api.get_ui_plugins()] == [DOMAIN]


# ---------------------------------------------------------------------------
# Withdrawal
# ---------------------------------------------------------------------------


async def test_declaration_is_withdrawn_on_removal(hass, with_dashboard, api):
    """Unloading the last entry removes the declaration."""
    await _async_register_ui_plugin(hass)
    assert [plugin.id for plugin in api.get_ui_plugins()] == [DOMAIN]

    _async_unregister_ui_plugin(hass)

    assert api.get_ui_plugins() == []


async def test_withdrawal_without_declaration_is_quiet(hass, api):
    """Withdrawing what was never declared is not an error."""
    _async_unregister_ui_plugin(hass)

    assert api.get_ui_plugins() == []


async def test_declaration_survives_a_reload(hass, with_dashboard, api):
    """A reload withdraws then restores the declaration."""
    await _async_register_ui_plugin(hass)
    _async_unregister_ui_plugin(hass)
    await _async_register_ui_plugin(hass)

    assert [plugin.id for plugin in api.get_ui_plugins()] == [DOMAIN]


# ---------------------------------------------------------------------------
# Entry lifecycle
# ---------------------------------------------------------------------------


async def test_setup_entry_declares_the_plugin(hass, with_dashboard, api):
    """Loading an entry declares the module, as a restart does.

    A dedicated entry is used because only the global entry forwards the sensor
    platform, and this test is about the declaration, not the platform setup.
    """
    entry = _add_entry(hass, target="vt-uid-1")

    from custom_components.vtherm_pellet_stove import async_setup_entry

    assert await async_setup_entry(hass, entry) is True
    assert [plugin.id for plugin in api.get_ui_plugins()] == [DOMAIN]


async def test_unload_of_the_last_entry_withdraws_the_plugin(hass, with_dashboard, api):
    """Removing the last entry leaves the dashboard registry empty."""
    from custom_components.vtherm_pellet_stove import (
        async_setup_entry,
        async_unload_entry,
    )

    entry = _add_entry(hass, target="vt-uid-1")
    await async_setup_entry(hass, entry)
    assert [plugin.id for plugin in api.get_ui_plugins()] == [DOMAIN]

    assert await async_unload_entry(hass, entry) is True

    assert api.get_ui_plugins() == []
