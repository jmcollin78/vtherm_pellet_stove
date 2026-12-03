/**
 * The call side of the WebSocket contract.
 *
 * The three commands are named here and nowhere else in the module, and their
 * payloads are typed here so that a change of shape in the integration breaks
 * the build rather than the card at run time. The integration reserves them to
 * administrators; a refusal arrives as an error of `callWS`, which the card
 * turns into a message.
 */

import type { Hass } from "@vtherm/dashboard-sdk";

/** The name of the command reading the effective values of a card. */
export const WS_GET_CONFIG = "vtherm_pellet_stove/config/get";

/** The name of the command writing a batch of values. */
export const WS_SAVE_CONFIG = "vtherm_pellet_stove/config/save";

/** The name of the command switching a thermostat between scopes. */
export const WS_SET_SCOPE = "vtherm_pellet_stove/config/scope";

/** The scope of the values, as the commands name it. */
export type Scope = "global" | "dedicated";

/** One config field, as the integration describes it. */
export interface FieldPayload {
    /** The config key, which is also the key of the value. */
    readonly key: string;
    /**
     * The kind of control: `number`, `integer`, `boolean`, `select` or
     * `text_list`. It is the `kind` of `const.ConfigField`, not the `type` of the
     * SDK's field definitions.
     */
    readonly kind: string;
    /** The smallest accepted value, for a numeric kind. */
    readonly min?: number;
    /** The largest accepted value, for a numeric kind. */
    readonly max?: number;
    /** The input step, for a numeric kind. */
    readonly step?: number;
    /** The unit shown after a numeric value. */
    readonly unit?: string;
    /** The accepted values, for a `select` kind. */
    readonly options?: readonly string[];
}

/** What the three commands answer. */
export interface ConfigPayload {
    /** The thermostat the values belong to, absent for the global entry. */
    readonly thermostat: string | null;
    /** Where the values come from. */
    readonly scope: Scope;
    /** The entry that owns the values, absent when none exists yet. */
    readonly entry_id: string | null;
    /** Unit used for temperature values and their field bounds. */
    readonly temperature_unit?: string;
    /** The effective values, by config key. */
    readonly values: Readonly<Record<string, unknown>>;
    /** The fields the card draws, in display order. */
    readonly fields: readonly FieldPayload[];
}

/** The answer of a save. */
export interface SavePayload extends ConfigPayload {
    /** The refusal of each faulty field, by config key. */
    readonly errors: Readonly<Record<string, string>>;
    /** Whether every value was written. */
    readonly saved: boolean;
}

/** Read the effective values of a card. */
export async function readConfig(
    hass: Hass,
    thermostat: string | undefined,
): Promise<ConfigPayload> {
    return hass.callWS<ConfigPayload>({
        type: WS_GET_CONFIG,
        temperature_unit: "system",
        thermostat: thermostat ?? null,
    });
}

/** Write a batch of values to the entry that owns them. */
export async function saveConfig(
    hass: Hass,
    { thermostat, temperature_unit = "°C" }: ConfigPayload,
    values: Readonly<Record<string, unknown>>,
): Promise<SavePayload> {
    return hass.callWS<SavePayload>({
        type: WS_SAVE_CONFIG,
        temperature_unit,
        thermostat,
        values,
    });
}

/** Switch a thermostat to a dedicated entry, or back to the global one. */
export async function setScope(
    hass: Hass,
    thermostat: string,
    scope: Scope,
): Promise<ConfigPayload> {
    return hass.callWS<ConfigPayload>({
        type: WS_SET_SCOPE,
        temperature_unit: "system",
        thermostat,
        scope,
    });
}

/**
 * The stable code of a refused call.
 *
 * A Home Assistant error carries its code in `code`, and the message of a
 * `HomeAssistantError` raised with a translation key carries it too. The card
 * translates the code, and falls back to a generic text when it has no key for
 * it: an integration newer than this bundle can name a refusal this module does
 * not know.
 */
export function errorCodeOf(error: unknown): string | undefined {
    if (typeof error !== "object" || error === null) {
        return undefined;
    }
    const record = error as Record<string, unknown>;
    const code = record["code"];
    if (typeof code === "string" && code !== "") {
        return code;
    }
    const data = record["data"];
    if (typeof data === "object" && data !== null) {
        const nested = (data as Record<string, unknown>)["code"];
        if (typeof nested === "string" && nested !== "") {
            return nested;
        }
    }
    return undefined;
}
