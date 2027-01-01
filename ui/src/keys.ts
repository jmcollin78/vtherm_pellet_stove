/**
 * The config keys the card draws, and how it groups them.
 *
 * The field table itself is not repeated here: the integration sends it with
 * every read, so a bounds change or a new field reaches the card without a
 * rebuild of the bundle. This module only says in which order and under which
 * heading the card shows the fields it receives, and which translation key
 * labels each one. A key the integration sends that is not listed below is
 * still drawn, under a last heading, with its raw key as the label: a card that
 * silently dropped a new setting would hide it from the user.
 */

import { isMessageKey, type MessageKey } from "./translations.js";

/** A config key, as the integration declares it in `const.CONFIG_FIELDS`. */
export type ConfigKey = string;

/** The heading of the group of the fields this module does not know. */
export const MORE_GROUP_KEY = "group.more";

/**
 * A group of fields of the card.
 *
 * A group drawn as advanced settings sits in a panel that is closed at first,
 * with the number of fields it holds: those settings are set once, and opening
 * them is a deliberate act. The other groups are drawn open, in the order the
 * card draws its sections.
 */
export interface FieldGroup {
    /** The translation key of the heading. */
    readonly title: MessageKey;
    /** The config keys of the group, in display order. */
    readonly keys: readonly ConfigKey[];
    /** Whether the group is an advanced setting, closed behind a panel. */
    readonly advanced?: boolean;
}

/**
 * The groups of the card, in display order.
 *
 * The order follows the regulation: the hysteresis decides when the stove
 * starts and stops, the guard-rails decide how often it may, and the power
 * control is the optional part that pilots the level of the stove. The safety
 * cut-off and the two on_percent bounds are set once for an installation and
 * are read again only when something goes wrong, so they sit in the advanced
 * settings.
 */
export const FIELD_GROUPS: readonly FieldGroup[] = [
    {
        title: "group.hysteresis",
        keys: ["hysteresis_on", "hysteresis_off"],
    },
    {
        title: "group.guardrails",
        keys: [
            "min_on_duration_min",
            "min_off_duration_min",
            "cooldown_duration_min",
        ],
    },
    {
        title: "group.power",
        keys: [
            "power_control_enabled",
            "power_control_attribute",
            "power_levels",
            "power_default_level_index",
            "power_min_level_interval_min",
            "power_boost_enabled",
            "power_boost_duration_min",
        ],
    },
    {
        title: "group.advanced",
        keys: ["min_on_percent", "max_on_percent", "safety_room_temp"],
        advanced: true,
    },
];

/** The config keys that belong to a group, as a flat list. */
export const GROUPED_KEYS: readonly ConfigKey[] = FIELD_GROUPS.flatMap(
    (group) => group.keys,
);

/** The key of the switch that turns the piloting of the level on and off. */
export const POWER_CONTROL_KEY: ConfigKey = "power_control_enabled";

/** The key of the switch that turns the boost after a setpoint increase on and off. */
export const POWER_BOOST_KEY: ConfigKey = "power_boost_enabled";

/**
 * The fields that only mean something while :data:`POWER_CONTROL_KEY` is on.
 *
 * The regulation builds no level mapper while the piloting is off, and the boost
 * only picks a level through that mapper: the five settings below are then read
 * by nobody, and their value changes nothing until the switch is turned back on.
 * The switch itself is deliberately absent from this list — disabling it would
 * make the feature impossible to turn back on.
 */
export const POWER_DEPENDENT_KEYS: readonly ConfigKey[] = [
    "power_control_attribute",
    "power_levels",
    "power_default_level_index",
    "power_min_level_interval_min",
    "power_boost_enabled",
    "power_boost_duration_min",
];

/**
 * The fields that only mean something while :data:`POWER_BOOST_KEY` is on.
 *
 * The regulation builds its boost manager only when the boost is enabled, and
 * that manager is the only reader of the duration: without the boost, the
 * duration is not even read, so it is drawn disabled.
 */
export const BOOST_DEPENDENT_KEYS: readonly ConfigKey[] = [
    "power_boost_duration_min",
];

/**
 * The groups actually drawn, given the keys the integration sent.
 *
 * A group with no field is dropped, so a thermostat whose values predate a new
 * group does not show an empty heading. The keys the module does not know are
 * gathered under :data:`MORE_GROUP_KEY`, in the order the integration sent
 * them, and only when there is at least one.
 *
 * @param keys - The config keys the integration sent, in its own order.
 * @returns The groups to draw, in display order.
 */
export function groupsFor(keys: readonly ConfigKey[]): readonly FieldGroup[] {
    const known = new Set(keys);
    const groups: FieldGroup[] = [];
    for (const group of FIELD_GROUPS) {
        const present = group.keys.filter((key) => known.has(key));
        if (present.length > 0) {
            groups.push({ ...group, keys: present });
        }
    }
    const others = keys.filter((key) => !GROUPED_KEYS.includes(key));
    if (others.length > 0) {
        groups.push({ title: MORE_GROUP_KEY, keys: others });
    }
    return groups;
}

/**
 * The label key of a field.
 *
 * The key is built from the config key, so a field added by a newer integration
 * is labelled by the catalog when the catalog already names it, and by its raw
 * key otherwise, see {@link fieldLabel}.
 *
 * @param key - The config key of the field.
 */
export function fieldLabelKey(key: ConfigKey): string {
    return `field.${key}`;
}

/** The helper key of a field, if the catalog has one. */
export function fieldHelperKey(key: ConfigKey): MessageKey | undefined {
    const candidate = `field.${key}.helper`;
    return isMessageKey(candidate) ? candidate : undefined;
}

/**
 * The label of a field, translated when the catalog names it.
 *
 * @param key - The config key of the field.
 * @param translate - The translation function of the plugin.
 */
export function fieldLabel(
    key: ConfigKey,
    translate: (key: MessageKey) => string,
): string {
    const candidate = fieldLabelKey(key);
    return isMessageKey(candidate) ? translate(candidate) : key;
}

/** Whether a field kind holds a number. */
export function isNumericKind(kind: string): boolean {
    return kind === "number" || kind === "integer";
}

/** The key of the entity the widgets read, as the SDK names it. */
export const KEY_PELLET_DEBUG = "pellet_debug";

/** The attribute names of the debug sensor the widgets read. */
export const ATTR_PHASE = "phase";
export const ATTR_IS_HEATING = "is_heating";
export const ATTR_ON_PERCENT = "on_percent";
export const ATTR_CURRENT_LEVEL = "current_level";
export const ATTR_CURRENT_LEVEL_INDEX = "current_level_index";
export const ATTR_ELAPSED_ON_MIN = "elapsed_on_min";
export const ATTR_ELAPSED_OFF_MIN = "elapsed_off_min";
export const ATTR_NEXT_ACTION_ALLOWED_AT = "next_action_allowed_at";
export const ATTR_LAST_REASON = "last_reason";
export const ATTR_BOOST_ACTIVE = "boost_active";
export const ATTR_BOOST_UNTIL = "boost_until";
export const ATTR_HYSTERESIS_ON = "hysteresis_on";
export const ATTR_HYSTERESIS_OFF = "hysteresis_off";
export const ATTR_MIN_ON_DURATION_MIN = "min_on_duration_min";
export const ATTR_MIN_OFF_DURATION_MIN = "min_off_duration_min";
export const ATTR_COOLDOWN_DURATION_MIN = "cooldown_duration_min";
export const ATTR_SAFETY_ROOM_TEMP = "safety_room_temp";

/** The phases the regulation publishes as the state of its sensor. */
export const PHASES = ["off", "igniting", "burning", "cooldown"] as const;

/** A phase of the regulation. */
export type Phase = (typeof PHASES)[number];

/** Whether a value is one of the published phases. */
export function isPhase(value: string | undefined): value is Phase {
    return value !== undefined && (PHASES as readonly string[]).includes(value);
}

/** The translation key of a phase, `phase.unknown` for a value that is not one. */
export function phaseKey(value: string | undefined): MessageKey {
    return isPhase(value) ? `phase.${value}` : "phase.unknown";
}

/**
 * Whether a visible field is disabled because its value has no effect.
 *
 * A field the card disables keeps its value, and the value is still written with
 * the other ones: the card only says that it changes nothing right now, it does
 * not erase a setting the user may want to keep for later.
 *
 * A field is inactive when a switch it depends on is off: power-dependent
 * settings when the piloting is off, and the boost duration when the boost is
 * off. Power-dependent settings are hidden while the piloting is off; the
 * boost duration stays visible but disabled when only the boost is off.
 *
 * The rule reads the values as the card shows them, a draft rather than the
 * saved ones, so that turning a switch off greys the dependent fields in the
 * same gesture, without waiting for a save. Hidden settings remain in the
 * draft just as disabled settings do.
 *
 * @param key - The config key of the field.
 * @param values - The values the card currently shows, by config key.
 * @returns Whether the field has no effect with those values.
 */
export function isFieldInactive(
    key: ConfigKey,
    values: Readonly<Record<string, unknown>>,
): boolean {
    // The boost is off: the duration it would run for is read by nobody. The
    // integration turns the boost on unless it says otherwise, so an absent value
    // must not grey the duration.
    if (BOOST_DEPENDENT_KEYS.includes(key) && values[POWER_BOOST_KEY] === false) {
        return true;
    }
    if (!POWER_DEPENDENT_KEYS.includes(key)) {
        return false;
    }
    // The same default holds for the piloting: only an explicit `false` greys.
    return values[POWER_CONTROL_KEY] === false;
}

/** Whether a power-control field should be omitted while its parent switch is off. */
export function isFieldHidden(
    key: ConfigKey,
    values: Readonly<Record<string, unknown>>,
): boolean {
    return (
        POWER_DEPENDENT_KEYS.includes(key) &&
        key !== "power_min_level_interval_min" &&
        values[POWER_CONTROL_KEY] === false
    );
}
