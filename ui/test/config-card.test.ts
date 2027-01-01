/**
 * The configuration card: the read, the draft, the save and the refusals.
 *
 * The card is drawn on a fake `hass` that answers the three commands the way
 * the integration does. The test acts as the user: it changes a selector, then
 * presses a button, and reads the state the card shows afterwards.
 *
 * The server side is simulated, not mocked field by field: the handler applies
 * the integration's rule — an out-of-range value is refused with the code
 * `out_of_range`, and no value is written — so a card that wrote anyway would
 * fail here.
 */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
    createFakeHass,
    defineHaControlMocks,
    assertCompleteTranslations,
} from "@vtherm/dashboard-sdk/testing";
import type { FakeHass } from "@vtherm/dashboard-sdk/testing";

import { PelletConfigCard } from "../src/config-card.js";
import { translations } from "../src/translations.js";
import type { ConfigPayload, FieldPayload } from "../src/config-api.js";

/** The two fields used in every case: one bounded number, one boolean. */
const FIELDS: readonly FieldPayload[] = [
    { key: "hysteresis_on", kind: "number", min: 0, max: 5, step: 0.01, unit: "°C" },
    { key: "power_control_enabled", kind: "boolean" },
];

const CYCLE_FIELDS: readonly FieldPayload[] = [
    { key: "hysteresis_on", kind: "number", min: 0, max: 5, step: 0.1, unit: "°C" },
    { key: "hysteresis_off", kind: "number", min: 0, max: 5, step: 0.1, unit: "°C" },
    { key: "min_on_duration_min", kind: "integer", min: 0, max: 240, step: 1, unit: "min" },
    { key: "min_off_duration_min", kind: "integer", min: 0, max: 240, step: 1, unit: "min" },
    { key: "cooldown_duration_min", kind: "integer", min: 0, max: 240, step: 1, unit: "min" },
    { key: "min_on_percent", kind: "number", min: 0, max: 100, step: 1, unit: "%" },
    { key: "max_on_percent", kind: "number", min: 0, max: 100, step: 1, unit: "%" },
    { key: "safety_room_temp", kind: "number", min: 0, max: 40, step: 0.1, unit: "°C" },
];

const POWER_FIELDS: readonly FieldPayload[] = [
    { key: "power_control_enabled", kind: "boolean" },
    { key: "power_control_attribute", kind: "select", options: ["fan_mode", "preset_mode"] },
    { key: "power_levels", kind: "text_list" },
    { key: "power_default_level_index", kind: "integer", min: 0, max: 10, step: 1 },
    { key: "power_boost_enabled", kind: "boolean" },
    { key: "power_boost_duration_min", kind: "integer", min: 0, max: 120, step: 1, unit: "min" },
];

/** The global entry, as the integration answers it. */
const GLOBAL_VALUES = { hysteresis_on: 0.2, power_control_enabled: false };

/** What the fake server holds, and how it answers. */
interface Server {
    /** The values of the dedicated entry, or undefined when the thermostat is global. */
    dedicated: Record<string, unknown> | undefined;
    /** The number of writes the server accepted. */
    writes: number;
}

/** Install a fake server on the `hass`, and return it. */
function installServer(
    hass: FakeHass,
    server: Server,
    fields: readonly FieldPayload[] = FIELDS,
): void {
    const payloadOf = (thermostat: string | null): ConfigPayload => {
        const dedicated = server.dedicated;
        return {
            thermostat,
            scope: dedicated === undefined ? "global" : "dedicated",
            entry_id: dedicated === undefined ? "global-entry" : "dedicated-entry",
            values:
                dedicated === undefined ? { ...GLOBAL_VALUES } : { ...dedicated },
            fields,
        };
    };
    hass.setWebSocketHandler((message) => {
        const thermostat =
            typeof message["thermostat"] === "string" ? message["thermostat"] : null;
        switch (message["type"]) {
            case "vtherm_pellet_stove/config/get":
                return payloadOf(thermostat);
            case "vtherm_pellet_stove/config/save": {
                const values = (message["values"] ?? {}) as Record<string, unknown>;
                const errors: Record<string, string> = {};
                const hysteresis = values["hysteresis_on"];
                if (
                    typeof hysteresis === "number" &&
                    (hysteresis < 0 || hysteresis > 5)
                ) {
                    errors["hysteresis_on"] = "out_of_range";
                }
                if (Object.keys(errors).length > 0) {
                    return { ...payloadOf(thermostat), saved: false, errors };
                }
                server.writes += 1;
                if (server.dedicated === undefined) {
                    Object.assign(GLOBAL_VALUES, values);
                } else {
                    Object.assign(server.dedicated, values);
                }
                return { ...payloadOf(thermostat), saved: true, errors: {} };
            }
            case "vtherm_pellet_stove/config/scope": {
                const scope = message["scope"];
                if (scope === "dedicated") {
                    server.dedicated = { ...(server.dedicated ?? GLOBAL_VALUES) };
                } else {
                    server.dedicated = undefined;
                }
                return payloadOf(thermostat);
            }
            default:
                throw new Error(`Unexpected message: ${String(message["type"])}`);
        }
    });
}

/** Draw the card in the page, with the properties the dashboard gives it. */
async function renderCard(
    hass: FakeHass,
    thermostatId: string,
): Promise<PelletConfigCard> {
    const card = document.createElement("vtherm-pellet-config") as PelletConfigCard;
    card.hass = hass;
    card.thermostatId = thermostatId;
    document.body.append(card);
    await card.updateComplete;
    // The first read is asynchronous: wait for the fields to be drawn.
    await new Promise((resolve) => setTimeout(resolve, 0));
    await card.updateComplete;
    return card;
}

/** The selector of a field, by its label, in the card. */
function selectorOf(card: PelletConfigCard, label: string): HTMLElement & { change(value: unknown): void } {
    const selectors = Array.from(card.shadowRoot?.querySelectorAll("ha-selector") ?? []);
    const found = selectors.find((element) => (element as { label?: string }).label === label);
    if (found === undefined) {
        throw new Error(`No selector labelled '${label}'`);
    }
    return found as HTMLElement & { change(value: unknown): void };
}

/** The button of the card whose text is the given one. */
function buttonOf(card: PelletConfigCard, text: string): HTMLButtonElement {
    const buttons = Array.from(card.shadowRoot?.querySelectorAll("button") ?? []);
    const found = buttons.find((element) => element.textContent?.trim() === text);
    if (found === undefined) {
        throw new Error(`No button '${text}'`);
    }
    return found;
}

/** The text of the card, for the notices. */
function textOf(card: PelletConfigCard): string {
    return card.shadowRoot?.textContent ?? "";
}

/**
 * The styles the card applies to itself, wherever the test environment puts
 * them: a style element in the shadow root, or an adopted stylesheet.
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

let server: Server;

beforeEach(() => {
    defineHaControlMocks();
    server = { dedicated: undefined, writes: 0 };
    if (customElements.get("vtherm-pellet-config") === undefined) {
        customElements.define("vtherm-pellet-config", PelletConfigCard);
    }
});

afterEach(() => {
    document.body.replaceChildren();
});

describe("the catalogs", () => {
    it("declares the French catalog complete and with no unknown key", async () => {
        await assertCompleteTranslations(translations, ["fr"]);
    });
});

describe("the power interval setting", () => {
    const fields: readonly FieldPayload[] = [
        { key: "power_control_enabled", kind: "boolean" },
        { key: "power_min_level_interval_min", kind: "integer", min: 0, max: 120, step: 1, unit: "min" },
    ];
    const label = "Minimum interval between power changes";

    it.each(["global", "dedicated"] as const)(
        "saves and rereads the interval in %s scope",
        async (scope) => {
            const hass = createFakeHass();
            const thermostat = scope === "global" ? "" : "entry-1";
            const values: Record<string, unknown> = {
                power_control_enabled: true,
                power_min_level_interval_min: 10,
            };
            const requests: Array<Record<string, unknown>> = [];
            hass.setWebSocketHandler((message) => {
                const payload: ConfigPayload = {
                    thermostat: thermostat || null,
                    scope,
                    entry_id: `${scope}-entry`,
                    values: { ...values },
                    fields,
                };
                if (message["type"] === "vtherm_pellet_stove/config/save") {
                    requests.push(message);
                    Object.assign(values, message["values"]);
                    return { ...payload, values: { ...values }, saved: true, errors: {} };
                }
                return payload;
            });
            const card = await renderCard(hass, thermostat);
            expect((selectorOf(card, label) as { value?: unknown }).value).toBe(10);
            selectorOf(card, label).change("15");
            await card.updateComplete;
            buttonOf(card, "Save").click();
            await new Promise((resolve) => setTimeout(resolve, 0));
            await card.updateComplete;
            expect(requests).toHaveLength(1);
            expect(requests[0]?.["thermostat"] ?? "").toBe(thermostat);
            expect(values["power_min_level_interval_min"]).toBe(15);
            expect((selectorOf(card, label) as { value?: unknown }).value).toBe(15);
        },
    );

    it("keeps the interval visible, disabled and unchanged when power is off", async () => {
        const hass = createFakeHass();
        server.dedicated = { power_control_enabled: true, power_min_level_interval_min: 10 };
        installServer(hass, server, fields);
        const card = await renderCard(hass, "entry-1");
        selectorOf(card, "Enable power level control").change(false);
        await card.updateComplete;
        const interval = selectorOf(card, label) as { disabled?: boolean; value?: unknown };
        expect(interval.disabled).toBe(true);
        expect(interval.value).toBe(10);
        buttonOf(card, "Save").click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(server.dedicated?.["power_min_level_interval_min"]).toBe(10);
    });

    it("shows a refused interval without saving any of the batch", async () => {
        const hass = createFakeHass();
        const values = { power_control_enabled: true, power_min_level_interval_min: 10 };
        hass.setWebSocketHandler((message) => {
            const payload: ConfigPayload = {
                thermostat: "entry-1",
                scope: "dedicated",
                entry_id: "dedicated-entry",
                values,
                fields,
            };
            return message["type"] === "vtherm_pellet_stove/config/save"
                ? { ...payload, saved: false, errors: { power_min_level_interval_min: "out_of_range" } }
                : payload;
        });
        const card = await renderCard(hass, "entry-1");
        selectorOf(card, label).change("121");
        await card.updateComplete;
        buttonOf(card, "Save").click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        await card.updateComplete;
        expect(values.power_min_level_interval_min).toBe(10);
        expect(textOf(card)).toContain("outside the allowed range");
    });
});

describe("the configuration card of a global thermostat", () => {
    it("shows the effective values, read-only while they come from the global entry", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        const card = await renderCard(hass, "entry-1");

        const selectors = Array.from(card.shadowRoot?.querySelectorAll("ha-selector") ?? []);
        expect(selectors).toHaveLength(2);
        for (const selector of selectors) {
            expect((selector as { disabled?: boolean }).disabled).toBe(true);
        }
        expect(textOf(card)).toContain("global");
    });

    it("offers to personalise the thermostat, and creates the entry at once", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        const card = await renderCard(hass, "entry-1");

        buttonOf(card, "Personalise this thermostat").click();
        await card.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(server.dedicated).toEqual(GLOBAL_VALUES);
        const selectors = Array.from(card.shadowRoot?.querySelectorAll("ha-selector") ?? []);
        for (const selector of selectors) {
            expect((selector as { disabled?: boolean }).disabled).toBe(false);
        }
    });

    it("shows the reason when the global entry does not exist", async () => {
        const hass = createFakeHass();
        hass.setWebSocketHandler(() => {
            throw Object.assign(new Error("refused"), { code: "no_global_entry" });
        });
        const card = await renderCard(hass, "entry-1");
        expect(textOf(card)).toContain("global");
        expect(card.shadowRoot?.querySelector("ha-selector")).toBeNull();
    });
});

describe("the configuration card of a dedicated thermostat", () => {
    beforeEach(() => {
        server.dedicated = { ...GLOBAL_VALUES };
    });

    it("hides unused power settings and gives boost its own row", async () => {
        const hass = createFakeHass();
        server.dedicated = {
            power_control_enabled: false,
            power_control_attribute: "fan_mode",
            power_levels: ["1", "2", "3", "4", "5"],
            power_default_level_index: 2,
            power_boost_enabled: true,
            power_boost_duration_min: 15,
        };
        installServer(hass, server, POWER_FIELDS);
        const card = await renderCard(hass, "entry-1");
        const labelsOf = (): string[] =>
            Array.from(card.shadowRoot?.querySelectorAll("ha-selector") ?? []).map(
                (selector) => String((selector as { label?: string }).label),
            );

        expect(labelsOf()).toEqual(["Enable power level control"]);
        selectorOf(card, "Enable power level control").change(true);
        await card.updateComplete;

        expect(labelsOf()).toEqual([
            "Enable power level control",
            "Power level attribute",
            "Power levels",
            "Default power level index",
            "Enable boost after setpoint increase",
            "Boost duration",
        ]);
        const boostFields = card.shadowRoot?.querySelector(".power-boost-fields");
        expect(boostFields?.children).toHaveLength(2);
        expect(
            Array.from(boostFields?.querySelectorAll("ha-selector") ?? []).map(
                (selector) => (selector as { label?: string }).label,
            ),
        ).toEqual([
            "Enable boost after setpoint increase",
            "Boost duration",
        ]);
        expect(styleTextOf(card)).toMatch(/\.power-boost-fields\s*\{[^}]*max-width:\s*632px/s);
        expect(
            (selectorOf(card, "Boost duration") as { value?: unknown }).value,
        ).toBe(15);
    });

    it("aligns the cycle fields and renders the advanced settings and diagram", async () => {
        const hass = createFakeHass();
        server.dedicated = {
            hysteresis_on: 0.5,
            hysteresis_off: 0.4,
            min_on_duration_min: 30,
            min_off_duration_min: 20,
            cooldown_duration_min: 10,
            min_on_percent: 10,
            max_on_percent: 100,
            safety_room_temp: 30,
        };
        installServer(hass, server, CYCLE_FIELDS);
        const card = await renderCard(hass, "entry-1");

        const grids = Array.from(card.shadowRoot?.querySelectorAll(".fields") ?? []);
        expect(grids.slice(0, 2).map((grid) => grid.children.length)).toEqual([2, 3]);

        const advanced = card.shadowRoot?.querySelector<HTMLDetailsElement>(
            "details.advanced",
        );
        expect(advanced?.open).toBe(false);
        expect(advanced?.querySelector(".fields")?.children).toHaveLength(3);
        const summary = advanced?.querySelector("summary");
        expect(summary?.textContent).toContain("3");

        const styles = styleTextOf(card);
        expect(styles).toMatch(/\.advanced > summary::after\s*\{/);
        expect(styles).toMatch(/\.advanced\[open\] > summary::after\s*\{/);
        expect(styles).toMatch(/list-style:\s*none/);
        summary?.click();
        expect(advanced?.open).toBe(true);
        summary?.click();
        expect(advanced?.open).toBe(false);

        const diagram = card.shadowRoot?.querySelector(".diagram");
        const svg = diagram?.querySelector("svg");
        expect(svg?.getAttribute("viewBox")).toBe("0 0 560 226");
        expect(svg?.querySelectorAll("line.axis")).toHaveLength(2);
        expect(svg?.querySelectorAll("line.threshold")).toHaveLength(3);
        expect(svg?.querySelectorAll("rect.phase")).toHaveLength(3);
        expect(diagram?.textContent).toContain("Schematic only");
        expect(diagram?.textContent).toContain("60 min");
    });

    it("saves a Fahrenheit draft in the unit returned by the server", async () => {
        const hass = createFakeHass();
        const payload = {
            thermostat: "entry-1",
            scope: "dedicated",
            entry_id: "dedicated-entry",
            temperature_unit: "°F",
            values: { hysteresis_on: 0.9 },
            fields: [{ ...FIELDS[0], unit: "°F", max: 9, step: 0.001 }],
        };
        const messages: unknown[] = [];
        hass.setWebSocketHandler((message) => {
            messages.push(message);
            return { ...payload, saved: true, errors: {} };
        });
        const card = await renderCard(hass, "entry-1");
        expect(messages[0]).toMatchObject({ temperature_unit: "system" });
        selectorOf(card, "Heating start threshold").change("1.8");
        await card.updateComplete;
        buttonOf(card, "Save").click();
        await card.updateComplete;
        expect(messages).toContainEqual(expect.objectContaining({
            type: "vtherm_pellet_stove/config/save",
            temperature_unit: "°F",
            values: { hysteresis_on: 1.8 },
        }));
    });

    it("writes the changed fields in one batch and shows the saved values", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        const card = await renderCard(hass, "entry-1");

        selectorOf(card, "Heating start threshold").change("0.4");
        selectorOf(card, "Enable power level control").change(true);
        await card.updateComplete;

        buttonOf(card, "Save").click();
        await card.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(server.writes).toBe(1);
        expect(server.dedicated).toEqual({
            hysteresis_on: 0.4,
            power_control_enabled: true,
        });
        expect(textOf(card)).toContain("Values saved.");
    });

    it("refuses an out-of-range value, names the field and writes nothing", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        const card = await renderCard(hass, "entry-1");

        selectorOf(card, "Heating start threshold").change("9");
        await card.updateComplete;

        buttonOf(card, "Save").click();
        await card.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(server.writes).toBe(0);
        expect(server.dedicated).toEqual(GLOBAL_VALUES);
        expect(textOf(card)).toContain("outside the allowed range");
    });

    it("discards a change without writing anything", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        const card = await renderCard(hass, "entry-1");

        selectorOf(card, "Heating start threshold").change("0.4");
        await card.updateComplete;
        expect(textOf(card)).toContain("Unsaved changes.");

        buttonOf(card, "Discard").click();
        await card.updateComplete;

        expect(textOf(card)).not.toContain("Unsaved changes.");
        expect(server.writes).toBe(0);
    });

    it("returns to the global entry when the personalisation is removed", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        const card = await renderCard(hass, "entry-1");

        buttonOf(card, "Use the global values").click();
        await card.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(server.dedicated).toBeUndefined();
        expect(textOf(card)).toContain("global");
    });

    it("draws its actions in the Home Assistant order, reset on the left", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        hass.setState("climate.living_room", "heat");
        hass.setEntity({
            entity_id: "climate.living_room",
            platform: "versatile_thermostat",
            device_id: "device-1",
            translation_key: "thermostat",
        });
        hass.setDevice({
            id: "device-1",
            identifiers: [["versatile_thermostat", "entry-1"]],
            name: "Living room",
        });

        const card = await renderCard(hass, "entry-1");
        const labels = Array.from(
            card.shadowRoot?.querySelectorAll(".card-actions button") ?? [],
        ).map((button) => button.textContent?.trim());

        // The configuration pages of Home Assistant put the destructive action on
        // the left and the draft actions together on the right.
        expect(labels).toEqual(["Reset regulation", "Discard", "Save"]);
        expect(styleTextOf(card)).toMatch(/\.card-actions\s*\{[^}]*justify-content:\s*flex-end/s);
        expect(styleTextOf(card)).toMatch(/\.card-actions \.danger\s*\{[^}]*margin-right:\s*auto/s);
    });

    it("draws its content and actions inside a ha-card", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        const card = await renderCard(hass, "");

        // The dashboard adds no frame around a contribution: the section carries its
        // own, like the native sections.
        expect(card.shadowRoot?.querySelector("ha-card")).not.toBeNull();
        expect(card.shadowRoot?.querySelector("ha-card .card-content")).not.toBeNull();
    });

    it("takes the margin and the readable width of a native section", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        const card = await renderCard(hass, "");

        const styles = styleTextOf(card);
        // The native sections put the card at 16 px from the page, and stop it at a
        // width that stays readable: this card must sit the same way.
        expect(styles).toMatch(/padding:\s*16px/);
        expect(styles).toMatch(/max-width:\s*1240px/);
    });

    it("offers the reset action, and never in the global card", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        hass.setState("climate.living_room", "heat");
        hass.setEntity({
            entity_id: "climate.living_room",
            platform: "versatile_thermostat",
            device_id: "device-1",
            translation_key: "thermostat",
        });
        hass.setDevice({
            id: "device-1",
            identifiers: [["versatile_thermostat", "entry-1"]],
            name: "Living room",
        });

        const card = await renderCard(hass, "entry-1");
        buttonOf(card, "Reset regulation").click();
        await card.updateComplete;

        expect(hass.serviceCalls).toHaveLength(1);
        expect(hass.serviceCalls[0]?.domain).toBe("vtherm_pellet_stove");
        expect(hass.serviceCalls[0]?.service).toBe("reset");
    });

    it("shows the refusal of a reset", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        hass.setState("climate.living_room", "heat");
        hass.setEntity({
            entity_id: "climate.living_room",
            platform: "versatile_thermostat",
            device_id: "device-1",
            translation_key: "thermostat",
        });
        hass.setDevice({
            id: "device-1",
            identifiers: [["versatile_thermostat", "entry-1"]],
            name: "Living room",
        });
        const callService = hass.callService.bind(hass);
        hass.callService = async (domain, service, data) => {
            void service;
            void data;
            void domain;
            throw Object.assign(new Error("refused"), { code: "reset_not_off" });
        };

        const card = await renderCard(hass, "entry-1");
        buttonOf(card, "Reset regulation").click();
        await card.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 0));

        // The previous binding is unused here: it only documents that the card uses
        // `callService` and not a private path.
        void callService;
        expect(textOf(card)).toContain("did not switch to OFF");
    });
});

describe("the fields the power control switch greys out", () => {
    /** The fields of the power group, as the integration sends them. */
    const POWER_FIELDS: readonly FieldPayload[] = [
        { key: "power_control_enabled", kind: "boolean" },
        { key: "power_control_attribute", kind: "select" },
        { key: "power_levels", kind: "text_list" },
        { key: "power_default_level_index", kind: "integer", min: 0, max: 10, step: 1 },
        { key: "power_boost_enabled", kind: "boolean" },
        { key: "power_boost_duration_min", kind: "integer", min: 0, max: 120, step: 1, unit: "min" },
    ];

    /** Answer every read with the given values, and one dedicated entry. */
    function installPowerServer(hass: FakeHass, values: Record<string, unknown>): void {
        const payload = (): ConfigPayload => ({
            thermostat: "entry-1",
            scope: "dedicated",
            entry_id: "dedicated-entry",
            values: { ...values },
            fields: POWER_FIELDS,
        });
        hass.setWebSocketHandler((message) => {
            switch (message["type"]) {
                case "vtherm_pellet_stove/config/get":
                    return payload();
                case "vtherm_pellet_stove/config/save":
                    return { ...payload(), saved: true, errors: {} };
                default:
                    throw new Error(`Unexpected message: ${String(message["type"])}`);
            }
        });
    }

    /** Whether the selector of a field is drawn disabled. */
    function disabledOf(card: PelletConfigCard, label: string): boolean | undefined {
        return (selectorOf(card, label) as { disabled?: boolean }).disabled;
    }

    function labelsOf(card: PelletConfigCard): string[] {
        return Array.from(card.shadowRoot?.querySelectorAll("ha-selector") ?? []).map(
            (selector) => String((selector as { label?: string }).label),
        );
    }

    it("hides the five dependent fields as soon as the switch is turned off", async () => {
        const hass = createFakeHass();
        installPowerServer(hass, { power_control_enabled: true });
        const card = await renderCard(hass, "entry-1");

        expect(labelsOf(card)).toEqual([
            "Enable power level control",
            "Power level attribute",
            "Power levels",
            "Default power level index",
            "Enable boost after setpoint increase",
            "Boost duration",
        ]);

        selectorOf(card, "Enable power level control").change(false);
        await card.updateComplete;

        // No save is needed: the fields follow the draft the user is editing.
        expect(labelsOf(card)).toEqual(["Enable power level control"]);
    });

    it("keeps the switch visible so the piloting can be turned back on", async () => {
        const hass = createFakeHass();
        installPowerServer(hass, { power_control_enabled: false });
        const card = await renderCard(hass, "entry-1");

        expect(disabledOf(card, "Enable power level control")).toBe(false);
        expect(labelsOf(card)).toEqual(["Enable power level control"]);

        selectorOf(card, "Enable power level control").change(true);
        await card.updateComplete;

        expect(disabledOf(card, "Power levels")).toBe(false);
        expect(labelsOf(card)).toContain("Boost duration");
    });

    it("keeps the value of hidden fields when the piloting is turned off", async () => {
        const hass = createFakeHass();
        const stored: Record<string, unknown> = {
            power_control_enabled: true,
            power_levels: ["1", "2"],
        };
        const payload = (): ConfigPayload => ({
            thermostat: "entry-1",
            scope: "dedicated",
            entry_id: "dedicated-entry",
            values: { ...stored },
            fields: POWER_FIELDS,
        });
        hass.setWebSocketHandler((message) => {
            switch (message["type"]) {
                case "vtherm_pellet_stove/config/get":
                    return payload();
                case "vtherm_pellet_stove/config/save":
                    Object.assign(stored, message["values"] ?? {});
                    return { ...payload(), saved: true, errors: {} };
                default:
                    throw new Error(`Unexpected message: ${String(message["type"])}`);
            }
        });
        const card = await renderCard(hass, "entry-1");

        selectorOf(card, "Enable power level control").change(false);
        await card.updateComplete;
        expect(labelsOf(card)).not.toContain("Power levels");

        buttonOf(card, "Save").click();
        await card.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 0));

        // The card hides the field, it does not erase its setting.
        expect(stored["power_control_enabled"]).toBe(false);
        expect(stored["power_levels"]).toEqual(["1", "2"]);
    });

    it("greys the boost duration as soon as the boost is turned off", async () => {
        const hass = createFakeHass();
        installPowerServer(hass, {
            power_control_enabled: true,
            power_boost_enabled: true,
        });
        const card = await renderCard(hass, "entry-1");

        // With the piloting and the boost on, the duration is editable.
        expect(disabledOf(card, "Boost duration")).toBe(false);

        selectorOf(card, "Enable boost after setpoint increase").change(false);
        await card.updateComplete;

        // No save was needed: the rule follows the draft the user is editing.
        expect(disabledOf(card, "Boost duration")).toBe(true);
        // The switch that turns the boost back on stays usable, and the fields of
        // the piloting keep their own state.
        expect(disabledOf(card, "Enable boost after setpoint increase")).toBe(false);
        expect(disabledOf(card, "Power levels")).toBe(false);
    });
});

describe("the configuration card of the global entry", () => {
    it("draws no reset action", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        const card = await renderCard(hass, "");

        const buttons = Array.from(card.shadowRoot?.querySelectorAll("button") ?? []);
        expect(buttons.some((button) => button.textContent?.includes("Reset"))).toBe(
            false,
        );
    });

    it("draws no scope switch either", async () => {
        const hass = createFakeHass();
        installServer(hass, server);
        const card = await renderCard(hass, "");

        const buttons = Array.from(card.shadowRoot?.querySelectorAll("button") ?? []);
        expect(
            buttons.some((button) => button.textContent?.includes("Personalise")),
        ).toBe(false);
    });
});
