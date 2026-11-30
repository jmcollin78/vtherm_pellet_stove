/**
 * The display of the values, and the grouping of the fields.
 *
 * These functions do not render: they turn a published value into a text, or a
 * list of keys into the headings of the card. A missing value stays a dash, and
 * a group with no field is not drawn.
 */

import { describe, expect, it } from "vitest";

import type { Hass } from "@vtherm/dashboard-sdk";

import {
    formatBoolean,
    formatCode,
    formatDateTime,
    formatNumber,
    formatTime,
    formatUnit,
    missing,
} from "../src/format.js";
import {
    FIELD_GROUPS,
    GROUPED_KEYS,
    MORE_GROUP_KEY,
    fieldLabel,
    fieldLabelKey,
    groupsFor,
    isNumericKind,
} from "../src/keys.js";

/** A `hass` that only carries the regional settings the formatters read. */
const hass = {
    language: "en",
    locale: { language: "en-US" },
} as unknown as Hass;

describe("format", () => {
    it("shows a dash for a value that is not published, never zero", () => {
        expect(formatNumber(undefined, hass)).toBe(missing());
        expect(formatNumber(Number.NaN, hass)).toBe(missing());
        expect(formatUnit(undefined, "°C", hass)).toBe(missing());
        expect(formatTime(undefined, hass)).toBe(missing());
        expect(formatDateTime(undefined, hass)).toBe(missing());
        expect(formatBoolean(undefined)).toBe(missing());
    });

    it("formats a number with the regional settings", () => {
        expect(formatNumber(1234.5, hass, 1)).toBe("1,234.5");
        expect(formatUnit(21.5, "°C", hass, 1)).toBe("21.5 °C");
    });

    it("keeps a boolean readable", () => {
        expect(formatBoolean(true)).not.toBe(missing());
        expect(formatBoolean(false)).not.toBe(missing());
        expect(formatBoolean(true)).not.toBe(formatBoolean(false));
    });

    it("formats an invalid date as a dash rather than a crash", () => {
        expect(formatTime("not a date", hass)).toBe(missing());
    });

    it("shows an unknown code as it is, and translates a known one", () => {
        // `locked_on` is named by the catalog, `a_new_reason` is not.
        expect(formatCode("locked_on", "reason")).not.toBe("locked_on");
        expect(formatCode("a_new_reason", "reason")).toBe("a_new_reason");
        expect(formatCode(undefined, "reason")).toBe(missing());
    });
});

describe("groupsFor", () => {
    it("keeps the groups that have a field, in display order", () => {
        const groups = groupsFor(["hysteresis_off", "hysteresis_on"]);
        expect(groups).toHaveLength(1);
        expect(groups[0]?.title).toBe("group.hysteresis");
        // The order of the group wins over the order the integration sent.
        expect(groups[0]?.keys).toEqual(["hysteresis_on", "hysteresis_off"]);
    });

    it("gathers the unknown keys under a last heading, in the sent order", () => {
        const groups = groupsFor(["hysteresis_on", "future_a", "future_b"]);
        const last = groups[groups.length - 1];
        expect(last?.title).toBe(MORE_GROUP_KEY);
        expect(last?.keys).toEqual(["future_a", "future_b"]);
    });

    it("drops a group with no field, and draws no heading at all for no key", () => {
        expect(groupsFor([])).toEqual([]);
    });

    it("draws every group when every key is sent", () => {
        const groups = groupsFor(GROUPED_KEYS);
        expect(groups).toHaveLength(FIELD_GROUPS.length);
    });
});

describe("field labels", () => {
    it("builds the label key from the config key", () => {
        expect(fieldLabelKey("hysteresis_on")).toBe("field.hysteresis_on");
    });

    it("translates a known field and falls back to the raw key", () => {
        expect(fieldLabel("hysteresis_on", (key) => `<${key}>`)).toBe(
            "<field.hysteresis_on>",
        );
        expect(fieldLabel("future_key", (key) => `<${key}>`)).toBe("future_key");
    });

    it("tells a numeric kind from the others", () => {
        expect(isNumericKind("number")).toBe(true);
        expect(isNumericKind("integer")).toBe(true);
        expect(isNumericKind("boolean")).toBe(false);
        expect(isNumericKind("select")).toBe(false);
    });
});
