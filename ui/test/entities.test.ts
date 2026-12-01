/**
 * The pure discovery of the pellet regulation.
 *
 * The module reads the two registries and the states, and never calls the
 * server, so every case below is a plain object: no component, no rendering.
 */

import { describe, expect, it } from "vitest";

import type { Hass, HassDeviceRegistryEntry, HassEntityRegistryEntry } from "@vtherm/dashboard-sdk";

import {
    climateOf,
    debugAttributes,
    debugSensorOf,
    isNumeric,
    isPelletThermostat,
    listPelletThermostats,
    numberOf,
    proportionalFunction,
    thermostatName,
} from "../src/entities.js";

/** A thermostat whose device is the one Versatile Thermostat gives its entry. */
const THERMOSTAT_DEVICE: HassDeviceRegistryEntry = {
    id: "device-1",
    identifiers: [["versatile_thermostat", "entry-1"]],
    name: "Living room",
};

/** The climate of that thermostat. */
const CLIMATE: HassEntityRegistryEntry = {
    entity_id: "climate.living_room",
    platform: "versatile_thermostat",
    device_id: "device-1",
    translation_key: "thermostat",
};

/** The diagnostic sensor of the plugin, on the same device. */
const DEBUG_SENSOR: HassEntityRegistryEntry = {
    entity_id: "sensor.living_room_pellet_debug",
    platform: "vtherm_pellet_stove",
    device_id: "device-1",
    translation_key: "pellet_debug",
};

/** The state of a climate that declares the pellet function. */
const PELLET_CLIMATE_STATE = {
    state: "heat",
    attributes: { configuration: { proportional_function: "pellet_regulation" } },
};

/** The state of a climate that declares another function. */
const TPI_CLIMATE_STATE = {
    state: "heat",
    attributes: { configuration: { proportional_function: "tpi" } },
};

/** A `hass` holding only what the module reads. */
function hassWith(parts: Partial<Hass>): Hass {
    return { language: "en", states: {}, ...parts } as unknown as Hass;
}

describe("isPelletThermostat", () => {
    it("recognises a thermostat whose debug sensor is on its device", () => {
        const hass = hassWith({
            devices: { "device-1": THERMOSTAT_DEVICE },
            entities: {
                [CLIMATE.entity_id]: CLIMATE,
                [DEBUG_SENSOR.entity_id]: DEBUG_SENSOR,
            },
            states: { [CLIMATE.entity_id]: PELLET_CLIMATE_STATE },
        });
        expect(isPelletThermostat(hass, "entry-1")).toBe(true);
    });

    it("recognises a thermostat before its sensor exists, from its climate", () => {
        const hass = hassWith({
            devices: { "device-1": THERMOSTAT_DEVICE },
            entities: { [CLIMATE.entity_id]: CLIMATE },
            states: { [CLIMATE.entity_id]: PELLET_CLIMATE_STATE },
        });
        expect(isPelletThermostat(hass, "entry-1")).toBe(true);
    });

    it("rejects a thermostat that uses another proportional function", () => {
        const hass = hassWith({
            devices: { "device-1": THERMOSTAT_DEVICE },
            entities: { [CLIMATE.entity_id]: CLIMATE },
            states: { [CLIMATE.entity_id]: TPI_CLIMATE_STATE },
        });
        expect(isPelletThermostat(hass, "entry-1")).toBe(false);
    });

    it("rejects an empty identifier and an unknown entry", () => {
        const hass = hassWith({});
        expect(isPelletThermostat(hass, "")).toBe(false);
        expect(isPelletThermostat(hass, "entry-unknown")).toBe(false);
    });

    it("does not invent a value when the candidate is not an object", () => {
        const hass = hassWith({
            devices: { "device-1": THERMOSTAT_DEVICE },
            entities: { [CLIMATE.entity_id]: CLIMATE },
            states: {
                [CLIMATE.entity_id]: {
                    state: "heat",
                    attributes: { configuration: "pellet_regulation" },
                },
            },
        });
        expect(proportionalFunction(hass, "entry-1")).toBeUndefined();
        expect(isPelletThermostat(hass, "entry-1")).toBe(false);
    });
});

describe("entitiesOf and its readers", () => {
    const hass = hassWith({
        devices: { "device-1": THERMOSTAT_DEVICE },
        entities: {
            [CLIMATE.entity_id]: CLIMATE,
            [DEBUG_SENSOR.entity_id]: DEBUG_SENSOR,
        },
        states: { [CLIMATE.entity_id]: PELLET_CLIMATE_STATE },
    });

    it("finds the climate and the debug sensor by their keys", () => {
        expect(climateOf(hass, "entry-1")).toBe(CLIMATE.entity_id);
        expect(debugSensorOf(hass, "entry-1")).toBe(DEBUG_SENSOR.entity_id);
    });

    it("returns nothing when the registries are absent", () => {
        const bare = hassWith({});
        expect(climateOf(bare, "entry-1")).toBeUndefined();
        expect(debugSensorOf(bare, "entry-1")).toBeUndefined();
        expect(thermostatName(bare, "entry-1")).toBe("entry-1");
        expect(listPelletThermostats(bare)).toEqual([]);
    });
});

describe("listPelletThermostats", () => {
    it("lists only the thermostats in the pellet regulation, sorted by name", () => {
        const hass = hassWith({
            devices: {
                "device-1": THERMOSTAT_DEVICE,
                "device-2": {
                    id: "device-2",
                    identifiers: [["versatile_thermostat", "entry-2"]],
                    name: "Attic",
                },
                "device-3": {
                    id: "device-3",
                    identifiers: [["versatile_thermostat", "entry-3"]],
                    name: "Garage",
                },
            },
            entities: {
                [CLIMATE.entity_id]: CLIMATE,
                [DEBUG_SENSOR.entity_id]: DEBUG_SENSOR,
                "climate.attic": {
                    entity_id: "climate.attic",
                    platform: "versatile_thermostat",
                    device_id: "device-2",
                    translation_key: "thermostat",
                },
                "climate.garage": {
                    entity_id: "climate.garage",
                    platform: "versatile_thermostat",
                    device_id: "device-3",
                    translation_key: "thermostat",
                },
            },
            states: {
                [CLIMATE.entity_id]: PELLET_CLIMATE_STATE,
                "climate.attic": TPI_CLIMATE_STATE,
                "climate.garage": PELLET_CLIMATE_STATE,
            },
        });
        expect(listPelletThermostats(hass)).toEqual(["entry-3", "entry-1"]);
    });

    it("ignores a device that is not a Versatile Thermostat one", () => {
        const hass = hassWith({
            devices: {
                "device-9": {
                    id: "device-9",
                    identifiers: [["other_integration", "entry-1"]],
                    name: "Something",
                },
            },
            entities: {},
            states: {},
        });
        expect(listPelletThermostats(hass)).toEqual([]);
    });
});

describe("thermostatName", () => {
    it("prefers the device name, then the friendly name, then the identifier", () => {
        const named = hassWith({
            devices: { "device-1": THERMOSTAT_DEVICE },
            entities: { [CLIMATE.entity_id]: CLIMATE },
            states: { [CLIMATE.entity_id]: PELLET_CLIMATE_STATE },
        });
        expect(thermostatName(named, "entry-1")).toBe("Living room");

        const friendly = hassWith({
            devices: { "device-1": { ...THERMOSTAT_DEVICE, name: null } },
            entities: { [CLIMATE.entity_id]: CLIMATE },
            states: {
                [CLIMATE.entity_id]: {
                    state: "heat",
                    attributes: { friendly_name: "Salon" },
                },
            },
        });
        expect(thermostatName(friendly, "entry-1")).toBe("Salon");
    });
});

describe("debugAttributes and the readers of a value", () => {
    it("reads the attributes of the debug sensor", () => {
        const hass = hassWith({
            devices: { "device-1": THERMOSTAT_DEVICE },
            entities: { [DEBUG_SENSOR.entity_id]: DEBUG_SENSOR },
            states: {
                [DEBUG_SENSOR.entity_id]: {
                    state: "burning",
                    attributes: { phase: "burning", on_percent: 0.42, boost_active: true },
                },
            },
        });
        const attributes = debugAttributes(hass, "entry-1");
        expect(attributes?.["phase"]).toBe("burning");
        expect(numberOf(attributes, "on_percent")).toBe(0.42);
    });

    it("returns undefined for an absent sensor, and for a value that is not a number", () => {
        const hass = hassWith({ devices: {}, entities: {}, states: {} });
        expect(debugAttributes(hass, "entry-1")).toBeUndefined();
        expect(numberOf({ on_percent: "hot" }, "on_percent")).toBeUndefined();
        expect(numberOf({ on_percent: "" }, "on_percent")).toBeUndefined();
        expect(numberOf(undefined, "on_percent")).toBeUndefined();
        expect(numberOf({ on_percent: "12.5" }, "on_percent")).toBe(12.5);
        expect(isNumeric("12.5")).toBe(true);
        expect(isNumeric(" ")).toBe(false);
    });
});
