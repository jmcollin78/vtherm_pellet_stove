/**
 * The contributions, as the dashboard validates and places them.
 *
 * The module is imported for real: its side effect is the registration, which
 * the fake dashboard checks with the same rules as the real one. A misspelled
 * translation key, an identifier that does not start with the plugin's name, or
 * a contribution the engine refuses therefore fails here, before the bundle is
 * published.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createFakeHost, defineHaControlMocks } from "@vtherm/dashboard-sdk/testing";
import type { FakeHost } from "@vtherm/dashboard-sdk/testing";

/** The identifier of the plugin, as Python registers it. */
const PLUGIN_ID = "vtherm_pellet_stove";

/** The identifier of a thermostat configuration entry. */
const THERMOSTAT_ID = "entry-1";

/** The registry of a thermostat in the pellet regulation. */
function registerPelletThermostat(host: FakeHost): void {
    const hass = host.hass;
    hass.setDevice({
        id: "device-1",
        identifiers: [["versatile_thermostat", THERMOSTAT_ID]],
        name: "Living room",
    });
    hass.setEntity({
        entity_id: "climate.living_room",
        platform: "versatile_thermostat",
        device_id: "device-1",
        translation_key: "thermostat",
    });
    hass.setEntity({
        entity_id: "sensor.living_room_pellet_debug",
        platform: PLUGIN_ID,
        device_id: "device-1",
        translation_key: "pellet_debug",
    });
    hass.setState("climate.living_room", "heat", {
        configuration: { proportional_function: "pellet_regulation" },
    });
    hass.setState("sensor.living_room_pellet_debug", "off", { phase: "off" });
}

let host: FakeHost;

beforeEach(async () => {
    defineHaControlMocks();
    host = createFakeHost({ knownPlugins: [PLUGIN_ID] });
    host.install();
    // A fresh module registry, so the entry point registers into this host rather
    // than into the one of a previous test.
    vi.resetModules();
    await import("../src/main.js");
});

afterEach(() => {
    host.uninstall();
    document.body.replaceChildren();
});

describe("the contributions of the plugin", () => {
    it("declares exactly the four expected contributions, without an issue", () => {
        expect(host.resolved("global_widget")).toHaveLength(1);
        expect(host.resolved("thermostat_widget")).toHaveLength(1);
        expect(host.resolved("thermostat_config")).toHaveLength(1);
        expect(host.resolved("general_config")).toHaveLength(1);
        expect(host.issues()).toEqual([]);
    });

    it("gives every contribution an identifier prefixed by the plugin's name", () => {
        for (const hook of [
            "global_widget",
            "thermostat_widget",
            "thermostat_config",
            "general_config",
        ] as const) {
            for (const entry of host.resolved(hook)) {
                expect(entry.id.startsWith(`${PLUGIN_ID}.`)).toBe(true);
            }
        }
    });

    it("draws its own save actions in the two configuration cards", () => {
        // `resolved` erases the hook-specific type, so the contribution is narrowed
        // here: both hooks declare the same `ConfigFields`.
        const cards = [
            ...host.resolved("thermostat_config"),
            ...host.resolved("general_config"),
        ] as readonly {
            contribution: { readonly save_actions?: "component" | "dashboard" };
        }[];
        expect(cards).toHaveLength(2);
        for (const card of cards) {
            expect(card.contribution.save_actions).toBe("component");
        }
    });

    it("gives the overview widget the full width", () => {
        const [overview] = host.resolved("global_widget");
        expect(overview?.size?.columns).toBe("full");
    });

    it("draws no widget on the overview when no thermostat uses the regulation", () => {
        const overview = host.resolved("global_widget");
        expect(host.visible(overview, { hass: host.hass })).toHaveLength(0);
    });

    it("draws the overview widget once a thermostat uses the regulation", () => {
        registerPelletThermostat(host);
        const overview = host.resolved("global_widget");
        expect(host.visible(overview, { hass: host.hass })).toHaveLength(1);
    });

    it("shows the contributions of a thermostat only for one in the regulation", () => {
        registerPelletThermostat(host);
        const widgets = host.resolved("thermostat_widget");
        const sections = host.resolved("thermostat_config");

        const context = {
            hass: host.hass,
            thermostatId: THERMOSTAT_ID,
            thermostatType: "over_climate" as const,
            values: {},
            centralValues: {},
        };
        expect(host.visible(widgets, context)).toHaveLength(1);
        expect(host.visible(sections, context)).toHaveLength(1);

        const other = { ...context, thermostatId: "entry-unknown" };
        expect(host.visible(widgets, other)).toHaveLength(0);
        expect(host.visible(sections, other)).toHaveLength(0);
    });
});
