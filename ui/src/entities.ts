/**
 * Reading the pellet regulation off the states Home Assistant publishes.
 *
 * A pellet thermostat is one whose diagnostic sensor exists, or, before the
 * regulation has published anything, one whose `climate` declares the pellet
 * proportional function. The first signal is the documented discovery path of
 * the SDK: the sensor joins the device of its thermostat precisely so that
 * `getEntryEntities` returns it under the translation key `pellet_debug`. The
 * second signal keeps the card reachable while the thermostat has not started.
 *
 * Every function here is pure and synchronous: it reads `hass.states`,
 * `hass.devices` and `hass.entities`, and never calls the server, so a
 * visibility condition can use it. Nothing is invented: a missing value stays
 * missing rather than becoming zero.
 */

import { VTHERM_DOMAIN, getEntryEntities } from "@vtherm/dashboard-sdk";
import type { Hass, HassState } from "@vtherm/dashboard-sdk";

import { KEY_PELLET_DEBUG } from "./keys.js";

/** The `proportional_function` value of a thermostat that uses this regulation. */
export const PELLET_FUNCTION = "pellet_regulation";

/** The state of an entity, or `undefined` when the registry holds none. */
export function stateOf(hass: Hass, entityId: string): HassState | undefined {
    return hass.states[entityId];
}

/**
 * The entities of a thermostat, or empty values when the registries are absent.
 *
 * The SDK function is pure but reads two optional registries; wrapping it here
 * keeps every caller free of a `try` of its own.
 */
function entitiesOf(
    hass: Hass,
    thermostatId: string,
): ReturnType<typeof getEntryEntities> {
    try {
        return getEntryEntities(hass, thermostatId);
    } catch {
        return { deviceId: undefined, entities: [], climate: undefined, byKey: {} };
    }
}

/** The `climate` entity of a thermostat, or `undefined` when it has none. */
export function climateOf(hass: Hass, thermostatId: string): string | undefined {
    return entitiesOf(hass, thermostatId).climate;
}

/** The diagnostic sensor of a thermostat, or `undefined` when it publishes none. */
export function debugSensorOf(
    hass: Hass,
    thermostatId: string,
): string | undefined {
    return entitiesOf(hass, thermostatId).byKey[KEY_PELLET_DEBUG];
}

/**
 * The `proportional_function` a thermostat declares, read from its climate.
 *
 * Versatile Thermostat publishes its resolved configuration under the
 * `configuration` attribute of the climate. The attribute is not recorded by
 * the recorder, but it is present in the live state, which is what a card
 * reads.
 */
export function proportionalFunction(
    hass: Hass,
    thermostatId: string,
): string | undefined {
    const entityId = climateOf(hass, thermostatId);
    if (entityId === undefined) {
        return undefined;
    }
    const attributes = hass.states[entityId]?.attributes;
    const configuration = attributes?.["configuration"];
    if (typeof configuration !== "object" || configuration === null) {
        return undefined;
    }
    const value = (configuration as Record<string, unknown>)["proportional_function"];
    return typeof value === "string" ? value : undefined;
}

/**
 * Whether a thermostat uses the pellet regulation.
 *
 * @param hass - The Home Assistant state.
 * @param thermostatId - The identifier of the configuration entry of the thermostat.
 */
export function isPelletThermostat(hass: Hass, thermostatId: string): boolean {
    if (thermostatId === "") {
        return false;
    }
    if (debugSensorOf(hass, thermostatId) !== undefined) {
        return true;
    }
    return proportionalFunction(hass, thermostatId) === PELLET_FUNCTION;
}

/**
 * Every thermostat that uses the pellet regulation, sorted by displayed name.
 *
 * The list is rebuilt from the devices registry rather than read from the SDK:
 * the SDK resolves one entry at a time and exports no enumeration of the
 * thermostats, and importing one from an internal path of the dashboard would
 * depend on a file that is not part of its contract.
 *
 * @param hass - The Home Assistant state.
 */
export function listPelletThermostats(hass: Hass): readonly string[] {
    const devices = hass.devices;
    if (devices === undefined) {
        return [];
    }
    const found: string[] = [];
    for (const device of Object.values(devices)) {
        for (const pair of device.identifiers ?? []) {
            if (pair[0] !== VTHERM_DOMAIN) {
                continue;
            }
            const entryId = pair[1];
            if (isPelletThermostat(hass, entryId) && !found.includes(entryId)) {
                found.push(entryId);
            }
            break;
        }
    }
    return found.sort((left, right) => {
        const leftName = thermostatName(hass, left);
        const rightName = thermostatName(hass, right);
        return leftName.localeCompare(rightName, hass.language);
    });
}

/**
 * The name a thermostat is shown under.
 *
 * The name of its device first, then the friendly name of its climate, then the
 * identifier of the entry: a row is never blank.
 */
export function thermostatName(hass: Hass, thermostatId: string): string {
    const deviceId = entitiesOf(hass, thermostatId).deviceId;
    const deviceName = deviceId === undefined ? undefined : hass.devices?.[deviceId]?.name;
    if (typeof deviceName === "string" && deviceName !== "") {
        return deviceName;
    }
    const entityId = climateOf(hass, thermostatId);
    const friendly =
        entityId === undefined
            ? undefined
            : hass.states[entityId]?.attributes["friendly_name"];
    if (typeof friendly === "string" && friendly !== "") {
        return friendly;
    }
    return thermostatId;
}

/**
 * The debug attributes a thermostat publishes.
 *
 * The value of the sensor is its phase, so the same attributes also hold a
 * `phase` entry; both are the same reading.
 */
export function debugAttributes(
    hass: Hass,
    thermostatId: string,
): Readonly<Record<string, unknown>> | undefined {
    const entityId = debugSensorOf(hass, thermostatId);
    if (entityId === undefined) {
        return undefined;
    }
    return hass.states[entityId]?.attributes;
}

/** Whether a state holds a readable number. */
export function isNumeric(value: string | undefined): boolean {
    if (value === undefined) {
        return false;
    }
    const trimmed = value.trim();
    return trimmed !== "" && Number.isFinite(Number(trimmed));
}

/** A number read from an attribute, or `undefined` when it is not one. */
export function numberOf(
    attributes: Readonly<Record<string, unknown>> | undefined,
    key: string,
): number | undefined {
    const value = attributes?.[key];
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }
    if (typeof value === "string" && isNumeric(value)) {
        return Number(value);
    }
    return undefined;
}

/** A boolean read from an attribute, or `undefined` when it is not one. */
export function booleanOf(
    attributes: Readonly<Record<string, unknown>> | undefined,
    key: string,
): boolean | undefined {
    const value = attributes?.[key];
    return typeof value === "boolean" ? value : undefined;
}

/** A text read from an attribute, or `undefined` when it is not one. */
export function textOf(
    attributes: Readonly<Record<string, unknown>> | undefined,
    key: string,
): string | undefined {
    const value = attributes?.[key];
    if (typeof value === "string" && value !== "") {
        return value;
    }
    return undefined;
}
