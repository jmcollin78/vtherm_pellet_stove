/**
 * Turning the integration's field descriptions into controls.
 *
 * The integration describes its fields with its own kinds (`number`, `integer`,
 * `boolean`, `select`, `text_list`), because the same table also drives its
 * options form and its validation. The SDK describes a field as a Home
 * Assistant selector. This module is the only place that translates one
 * vocabulary into the other, so a control is drawn the same way everywhere and
 * an unknown kind degrades to a text box instead of an exception.
 */

import { selectorOf } from "@vtherm/dashboard-sdk";
import type { FieldDefinition, SelectOption } from "@vtherm/dashboard-sdk";

import type { FieldPayload } from "./config-api.js";
import { isNumericKind } from "./keys.js";

/**
 * The SDK's view of a field: its type, its key and the bounds it accepts.
 *
 * @param field - The description of the field, as the integration sent it.
 * @param labelOf - The label of a select option, by stored value.
 */
export function definitionOf(
    field: FieldPayload,
    labelOf: (value: string) => string,
): FieldDefinition {
    if (isNumericKind(field.kind)) {
        return {
            type: field.kind === "integer" ? "integer" : "number",
            key: field.key,
            ...(field.min === undefined ? {} : { min: field.min }),
            ...(field.max === undefined ? {} : { max: field.max }),
            ...(field.step === undefined ? {} : { step: field.step }),
            ...(field.unit === undefined ? {} : { unit: field.unit }),
        };
    }
    switch (field.kind) {
        case "boolean":
            return { type: "boolean", key: field.key };
        case "text_list":
            return { type: "text_list", key: field.key };
        case "select":
            return { type: "select", key: field.key, options: optionsOf(field, labelOf) };
        case "text":
            return { type: "text", key: field.key };
        default:
            // A kind this bundle does not know: the value is shown and edited as a
            // text, which never invents a bound the integration would then refuse.
            return { type: "text", key: field.key };
    }
}

/**
 * The options of a select field.
 *
 * The values are the ones the integration accepts. The labels are supplied by
 * the caller, which falls back to the raw value when the catalog does not name
 * it, so that a new option of a newer integration stays readable.
 */
function optionsOf(
    field: FieldPayload,
    labelOf: (value: string) => string,
): readonly SelectOption[] {
    return (field.options ?? []).map((value) => ({ value, label: labelOf(value) }));
}

/** The Home Assistant selector of a field, for `ha-selector`. */
export function selectorFor(
    field: FieldPayload,
    labelOf: (value: string) => string,
): ReturnType<typeof selectorOf> {
    return selectorOf(definitionOf(field, labelOf));
}
