/**
 * The rules the card applies to the fields it receives.
 *
 * A field whose value the regulation ignores is drawn disabled. The rule is
 * pure, and it lives here rather than in the card so that it can be stated and
 * checked without drawing anything: the shape of the disabled set is the
 * contract, not the selector that shows it.
 */

import { describe, expect, it } from "vitest";

import {
    BOOST_DEPENDENT_KEYS,
    FIELD_GROUPS,
    GROUPED_KEYS,
    POWER_BOOST_KEY,
    POWER_CONTROL_KEY,
    POWER_DEPENDENT_KEYS,
    groupsFor,
    isFieldHidden,
    isFieldInactive,
} from "../src/keys.js";

/** The values of a card whose power control is in a given state. */
function valuesWith(powerControl: boolean | undefined): Record<string, unknown> {
    return powerControl === undefined
        ? {}
        : { [POWER_CONTROL_KEY]: powerControl };
}

describe("the fields that depend on the power control switch", () => {
    it("keeps the switch itself out of the disabled set", () => {
        expect(POWER_DEPENDENT_KEYS).not.toContain(POWER_CONTROL_KEY);
    });

    it("covers every other field of the power group", () => {
        const powerGroup = FIELD_GROUPS.find(
            (group) => group.title === "group.power",
        );
        expect(powerGroup).toBeDefined();
        const expected = (powerGroup?.keys ?? []).filter(
            (key) => key !== POWER_CONTROL_KEY,
        );
        expect([...POWER_DEPENDENT_KEYS]).toEqual(expected);
    });

    it("names only keys the card draws", () => {
        for (const key of POWER_DEPENDENT_KEYS) {
            expect(GROUPED_KEYS).toContain(key);
        }
    });
});

describe("isFieldInactive", () => {
    it("disables the five dependent fields when the piloting is off", () => {
        const values = valuesWith(false);
        for (const key of POWER_DEPENDENT_KEYS) {
            expect(isFieldInactive(key, values)).toBe(true);
        }
    });

    it("leaves the switch usable when the piloting is off", () => {
        expect(isFieldInactive(POWER_CONTROL_KEY, valuesWith(false))).toBe(false);
    });

    it("disables nothing when the piloting is on", () => {
        const values = valuesWith(true);
        for (const key of GROUPED_KEYS) {
            expect(isFieldInactive(key, values)).toBe(false);
        }
    });

    it("disables nothing on the other groups, whatever the piloting", () => {
        const values = valuesWith(false);
        expect(isFieldInactive("hysteresis_on", values)).toBe(false);
        expect(isFieldInactive("safety_room_temp", values)).toBe(false);
        expect(isFieldInactive("a_key_the_card_does_not_know", values)).toBe(false);
    });

    it("disables nothing when the value is absent or not a boolean", () => {
        expect(isFieldInactive("power_levels", valuesWith(undefined))).toBe(false);
        expect(isFieldInactive("power_levels", { [POWER_CONTROL_KEY]: "off" })).toBe(
            false,
        );
    });
});

describe("isFieldHidden", () => {
    it("keeps the interval visible but disabled when control is off", () => {
        const values = valuesWith(false);
        for (const key of POWER_DEPENDENT_KEYS) {
            expect(isFieldHidden(key, values)).toBe(
                key !== "power_min_level_interval_min",
            );
        }
        expect(isFieldInactive("power_min_level_interval_min", values)).toBe(true);
        expect(isFieldHidden(POWER_CONTROL_KEY, values)).toBe(false);
        expect(isFieldHidden("hysteresis_on", values)).toBe(false);
    });

    it("keeps power settings visible when control is on or unspecified", () => {
        for (const values of [valuesWith(true), valuesWith(undefined)]) {
            for (const key of POWER_DEPENDENT_KEYS) {
                expect(isFieldHidden(key, values)).toBe(false);
            }
        }
    });
});

describe("groupsFor", () => {
    it("keeps the advanced group marked as advanced after filtering its fields", () => {
        const groups = groupsFor([
            "min_on_percent",
            "max_on_percent",
            "safety_room_temp",
        ]);
        expect(groups).toEqual([
            {
                title: "group.advanced",
                keys: ["min_on_percent", "max_on_percent", "safety_room_temp"],
                advanced: true,
            },
        ]);
    });
});

describe("the fields that depend on the boost switch", () => {
    it("keeps the boost switch itself out of the disabled set", () => {
        expect(BOOST_DEPENDENT_KEYS).not.toContain(POWER_BOOST_KEY);
    });

    it("names only keys of the power group", () => {
        for (const key of BOOST_DEPENDENT_KEYS) {
            expect(GROUPED_KEYS).toContain(key);
        }
    });

    it("disables the duration when the boost is off, and only the duration", () => {
        const values = {
            [POWER_CONTROL_KEY]: true,
            [POWER_BOOST_KEY]: false,
        };
        expect(isFieldInactive("power_boost_duration_min", values)).toBe(true);
        // The switch that turns the boost back on stays usable, and the other
        // settings of the piloting keep their own rule.
        expect(isFieldInactive(POWER_BOOST_KEY, values)).toBe(false);
        expect(isFieldInactive("power_levels", values)).toBe(false);
    });

    it("leaves the duration usable when the boost is on", () => {
        const values = {
            [POWER_CONTROL_KEY]: true,
            [POWER_BOOST_KEY]: true,
        };
        expect(isFieldInactive("power_boost_duration_min", values)).toBe(false);
    });

    it("keeps the duration greyed while the piloting is off, boost or not", () => {
        const values = {
            [POWER_CONTROL_KEY]: false,
            [POWER_BOOST_KEY]: true,
        };
        expect(isFieldInactive("power_boost_duration_min", values)).toBe(true);
    });

    it("greys nothing when the boost value is absent", () => {
        expect(
            isFieldInactive("power_boost_duration_min", {
                [POWER_CONTROL_KEY]: true,
            }),
        ).toBe(false);
    });
});
