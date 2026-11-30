/**
 * The two read-only widgets: the overview and the diagnosis.
 *
 * Both draw from the attributes the regulation publishes, and both are drawn
 * without a server call. The test checks the two promises that matter to a
 * user: a published value is shown, and an absent one is shown as absent rather
 * than as zero.
 */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createFakeHass, defineHaControlMocks } from "@vtherm/dashboard-sdk/testing";
import type { FakeHass } from "@vtherm/dashboard-sdk/testing";

import { PelletDiagnosticsWidget } from "../src/diagnostics-widget.js";
import { PelletOverviewWidget } from "../src/overview-widget.js";

/** The thermostat used in every case. */
const THERMOSTAT_ID = "entry-1";

/** Register a pellet thermostat, and return the state of its debug sensor. */
function registerThermostat(
    hass: FakeHass,
    attributes: Readonly<Record<string, unknown>> = {},
): void {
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
        platform: "vtherm_pellet_stove",
        device_id: "device-1",
        translation_key: "pellet_debug",
    });
    hass.setState("climate.living_room", "heat");
    hass.setState("sensor.living_room_pellet_debug", "burning", {
        phase: "burning",
        is_heating: true,
        on_percent: 0.42,
        current_level: "high",
        elapsed_on_min: 12,
        last_reason: "below_on_threshold",
        next_action_allowed_at: "2026-01-01T12:30:00+00:00",
        boost_active: false,
        hysteresis_on: 0.2,
        hysteresis_off: 0.1,
        min_on_duration_min: 15,
        min_off_duration_min: 10,
        cooldown_duration_min: 5,
        safety_room_temp: 28,
        ...attributes,
    });
}

/** Draw a widget in the page, and wait for its first render. */
async function render<T extends HTMLElement>(element: T, hass: FakeHass): Promise<T> {
    (element as unknown as { hass: FakeHass }).hass = hass;
    document.body.append(element);
    await (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    return element;
}

beforeEach(() => {
    defineHaControlMocks();
    if (customElements.get("vtherm-pellet-overview") === undefined) {
        customElements.define("vtherm-pellet-overview", PelletOverviewWidget);
    }
    if (customElements.get("vtherm-pellet-diagnostics") === undefined) {
        customElements.define(
            "vtherm-pellet-diagnostics",
            PelletDiagnosticsWidget,
        );
    }
});

afterEach(() => {
    document.body.replaceChildren();
});

describe("the overview widget", () => {
    it("draws one row per pellet thermostat, with its phase and its reason", async () => {
        const hass = createFakeHass();
        registerThermostat(hass);
        const widget = await render(
            document.createElement("vtherm-pellet-overview") as PelletOverviewWidget,
            hass,
        );

        const text = widget.shadowRoot?.textContent ?? "";
        expect(text).toContain("Living room");
        expect(text).toContain("Burning");
        expect(text).toContain("Below the start threshold");
    });

    it("draws nothing when no thermostat uses the regulation", async () => {
        const hass = createFakeHass();
        const widget = await render(
            document.createElement("vtherm-pellet-overview") as PelletOverviewWidget,
            hass,
        );
        expect(widget.shadowRoot?.querySelector("table")).toBeNull();
    });

    it("shows a dash for a value that is not published, never a zero", async () => {
        const hass = createFakeHass();
        registerThermostat(hass, { next_action_allowed_at: undefined });
        const widget = await render(
            document.createElement("vtherm-pellet-overview") as PelletOverviewWidget,
            hass,
        );

        const cells = Array.from(widget.shadowRoot?.querySelectorAll("td") ?? []);
        const next = cells[cells.length - 1];
        expect(next?.textContent?.trim()).toBe("—");
    });
});

describe("the diagnostics widget", () => {
    it("draws the state and the guard-rails the regulation published", async () => {
        const hass = createFakeHass();
        registerThermostat(hass);
        const widget = document.createElement(
            "vtherm-pellet-diagnostics",
        ) as PelletDiagnosticsWidget;
        widget.thermostatId = THERMOSTAT_ID;
        await render(widget, hass);

        const text = widget.shadowRoot?.textContent ?? "";
        expect(text).toContain("42 %");
        expect(text).toContain("Burning");
        expect(text).toContain("high");
        expect(text).toContain("28");
    });

    it("says the sensor is missing rather than drawing an empty diagnosis", async () => {
        const hass = createFakeHass();
        hass.setDevice({
            id: "device-1",
            identifiers: [["versatile_thermostat", THERMOSTAT_ID]],
            name: "Living room",
        });
        const widget = document.createElement(
            "vtherm-pellet-diagnostics",
        ) as PelletDiagnosticsWidget;
        widget.thermostatId = THERMOSTAT_ID;
        await render(widget, hass);

        expect(widget.shadowRoot?.textContent).toContain(
            "does not publish its pellet diagnostics",
        );
    });

    it("draws nothing before it knows which thermostat it describes", async () => {
        const hass = createFakeHass();
        registerThermostat(hass);
        const widget = await render(
            document.createElement("vtherm-pellet-diagnostics") as PelletDiagnosticsWidget,
            hass,
        );
        expect(widget.shadowRoot?.querySelector("dl")).toBeNull();
    });
});
