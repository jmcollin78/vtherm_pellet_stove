/**
 * Displaying the values the regulation publishes, without inventing any.
 *
 * A missing value is shown as a dash, never as zero: a stove that has not
 * published its next allowed action is not a stove whose next action is now.
 * The formats follow the regional settings of the user, which the dashboard
 * hands over in `hass.locale`.
 */

import type { Hass } from "@vtherm/dashboard-sdk";

import { tryTranslate, translations } from "./translations.js";

/** The text shown for a value that is not published. */
export function missing(): string {
    return translations.t("overview.none");
}

/**
 * A number, formatted with the precision the value needs.
 *
 * @param value - The number, or `undefined` when it is not published.
 * @param hass - The Home Assistant state, for the language of the user.
 * @param maximumFractionDigits - The precision to keep.
 */
export function formatNumber(
    value: number | undefined,
    hass: Hass,
    maximumFractionDigits = 2,
): string {
    if (value === undefined || !Number.isFinite(value)) {
        return missing();
    }
    try {
        return new Intl.NumberFormat(hass.locale?.language ?? hass.language, {
            maximumFractionDigits,
        }).format(value);
    } catch {
        return String(value);
    }
}

/** A number followed by a unit, or the dash when it is not published. */
export function formatUnit(
    value: number | undefined,
    unit: string,
    hass: Hass,
    maximumFractionDigits = 2,
): string {
    const number = formatNumber(value, hass, maximumFractionDigits);
    return number === missing() ? number : `${number} ${unit}`;
}

/**
 * A timestamp of the regulation, as a time of the day.
 *
 * The regulation publishes ISO 8601 dates. Only the time is shown: the widgets
 * answer "when may the stove act next", which is always within the hour.
 *
 * @param value - The ISO 8601 date, or `undefined` when it is not published.
 * @param hass - The Home Assistant state, for the regional settings.
 */
export function formatTime(value: string | undefined, hass: Hass): string {
    if (value === undefined) {
        return missing();
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return missing();
    }
    try {
        return new Intl.DateTimeFormat(hass.locale?.language ?? hass.language, {
            hour: "2-digit",
            minute: "2-digit",
            ...(hass.locale?.time_format === "12" ? { hour12: true } : {}),
        }).format(date);
    } catch {
        return value;
    }
}

/** A published boolean, as a translated yes or no, or the dash. */
export function formatBoolean(value: boolean | undefined): string {
    if (value === undefined) {
        return missing();
    }
    return translations.t(value ? "common.yes" : "common.no");
}

/**
 * A date and a time, for a value that is not necessarily within the hour.
 *
 * @param value - The ISO 8601 date, or `undefined` when it is not published.
 * @param hass - The Home Assistant state, for the regional settings.
 */
export function formatDateTime(value: string | undefined, hass: Hass): string {
    if (value === undefined) {
        return missing();
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return missing();
    }
    try {
        return new Intl.DateTimeFormat(hass.locale?.language ?? hass.language, {
            day: "2-digit",
            month: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        }).format(date);
    } catch {
        return value;
    }
}

/**
 * A code the regulation publishes, translated when the catalog names it.
 *
 * The regulation names its last reason with a stable code (`locked_on`). A code
 * this bundle does not know is shown as it is, because a reason the user can
 * read, however raw, is better than a dash.
 *
 * @param value - The code, or `undefined` when it is not published.
 * @param prefix - The prefix of the keys that name it, `reason` for instance.
 */
export function formatCode(value: string | undefined, prefix: string): string {
    if (value === undefined) {
        return missing();
    }
    return tryTranslate(`${prefix}.${value}`) ?? value;
}
