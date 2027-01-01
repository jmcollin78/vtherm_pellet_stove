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

/**
 * The styles a Lit element applies to itself, wherever the test environment
 * puts them: a style element in the shadow root, or an adopted stylesheet.
 */
function styleTextOf(element: HTMLElement): string {
    const root = element.shadowRoot;
    const inline = Array.from(root?.querySelectorAll("style") ?? [])
        .map((style) => style.textContent ?? "")
        .join("\n");
    if (inline !== "") {
        return inline;
    }
    const sheets =
        (root as unknown as { adoptedStyleSheets?: readonly CSSStyleSheet[] })
            .adoptedStyleSheets ?? [];
    return sheets
        .map((sheet) => Array.from(sheet.cssRules).map((rule) => rule.cssText).join("\n"))
        .join("\n");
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
    it("allows long labels and values to wrap within its columns", async () => {
        const hass = createFakeHass();
        const reason = "an_unusually_long_diagnostic_reason_without_spaces";
        registerThermostat(hass, { last_reason: reason });
        const widget = document.createElement(
            "vtherm-pellet-diagnostics",
        ) as PelletDiagnosticsWidget;
        widget.thermostatId = THERMOSTAT_ID;
        await render(widget, hass);

        const styles = styleTextOf(widget);
        expect(styles).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(0,\s*1fr\)/);
        expect(styles).toMatch(/dt,\s*dd\s*\{[^}]*overflow-wrap:\s*anywhere/s);
        expect(widget.shadowRoot?.textContent).toContain(reason);
    });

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

describe("the layout the dashboard expects of a widget", () => {
    /** The two widgets, with the properties the dashboard gives each one. */
    async function draw(
        tag: "vtherm-pellet-overview" | "vtherm-pellet-diagnostics",
    ): Promise<HTMLElement> {
        const hass = createFakeHass();
        registerThermostat(hass);
        const widget = document.createElement(tag) as HTMLElement & {
            thermostatId: string;
        };
        widget.thermostatId = THERMOSTAT_ID;
        return render(widget, hass);
    }

    it("adds the padding of the card the dashboard draws around it", async () => {
        // The dashboard draws the border of a widget, so the widget draws none: it
        // only adds the inner padding that puts its title where a native one sits.
        for (const tag of [
            "vtherm-pellet-overview",
            "vtherm-pellet-diagnostics",
        ] as const) {
            const styles = styleTextOf(await draw(tag));
            expect(styles).toContain("padding: 16px");
            expect(styles).not.toMatch(/border:\s*\d/);
        }
    });

    it("draws no frame of its own", async () => {
        for (const tag of [
            "vtherm-pellet-overview",
            "vtherm-pellet-diagnostics",
        ] as const) {
            const widget = await draw(tag);
            expect(widget.shadowRoot?.querySelector("ha-card")).toBeNull();
        }
    });
});
