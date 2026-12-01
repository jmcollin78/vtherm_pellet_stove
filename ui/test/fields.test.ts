/**
 * The translation of the integration's vocabulary into the SDK's.
 *
 * A field the module does not know degrades to a text box: the card must never
 * invent a bound, so it never draws a numeric control for an unknown kind.
 */

import { describe, expect, it } from "vitest";

import { definitionOf } from "../src/fields.js";
import type { FieldPayload } from "../src/config-api.js";

/** The label of a select option in these tests. */
function labelOf(value: string): string {
    return `label:${value}`;
}

/** A field of one kind, with the bounds of a numeric field. */
function field(kind: string, extra: Partial<FieldPayload> = {}): FieldPayload {
    return { key: "some_key", kind, ...extra };
}

describe("definitionOf", () => {
    it("describes a number with its bounds, its step and its unit", () => {
        const definition = definitionOf(
            field("number", { min: 0, max: 5, step: 0.01, unit: "°C" }),
            labelOf,
        );
        expect(definition).toEqual({
            type: "number",
            key: "some_key",
            min: 0,
            max: 5,
            step: 0.01,
            unit: "°C",
        });
    });

    it("describes an integer as an integer", () => {
        const definition = definitionOf(field("integer", { min: 0, max: 240 }), labelOf);
        expect(definition.type).toBe("integer");
    });

    it("never invents a bound the integration did not send", () => {
        const definition = definitionOf(field("number"), labelOf);
        expect(definition).toEqual({ type: "number", key: "some_key" });
    });

    it("describes a boolean, a text and a list of texts", () => {
        expect(definitionOf(field("boolean"), labelOf)).toEqual({
            type: "boolean",
            key: "some_key",
        });
        expect(definitionOf(field("text"), labelOf)).toEqual({
            type: "text",
            key: "some_key",
        });
        expect(definitionOf(field("text_list"), labelOf)).toEqual({
            type: "text_list",
            key: "some_key",
        });
    });

    it("labels the options of a select from the caller", () => {
        const definition = definitionOf(
            field("select", { options: ["fan_mode", "preset_mode"] }),
            labelOf,
        );
        expect(definition).toEqual({
            type: "select",
            key: "some_key",
            options: [
                { value: "fan_mode", label: "label:fan_mode" },
                { value: "preset_mode", label: "label:preset_mode" },
            ],
        });
    });

    it("draws an unknown kind as a text, so a newer integration stays usable", () => {
        expect(definitionOf(field("a_kind_from_the_future"), labelOf)).toEqual({
            type: "text",
            key: "some_key",
        });
    });
});
