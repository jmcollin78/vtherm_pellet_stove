/**
 * The widget of the overview of a thermostat: the pellet diagnosis.
 *
 * The widget is read-only. It shows what the regulation decided and why, and
 * the guard-rails that bounded that decision, without offering any control: the
 * settings are edited in the configuration card, which is the only place that
 * writes them.
 */

import type { Hass, ThermostatProps } from "@vtherm/dashboard-sdk";
import { css, html, nothing } from "lit";
import type { TemplateResult } from "lit";

import { PelletElement } from "./base.js";
import { booleanOf, debugAttributes, numberOf, textOf } from "./entities.js";
import { formatBoolean, formatCode, formatTime, formatUnit, missing } from "./format.js";
import {
    ATTR_BOOST_ACTIVE,
    ATTR_BOOST_UNTIL,
    ATTR_COOLDOWN_DURATION_MIN,
    ATTR_CURRENT_LEVEL,
    ATTR_ELAPSED_OFF_MIN,
    ATTR_ELAPSED_ON_MIN,
    ATTR_HYSTERESIS_OFF,
    ATTR_HYSTERESIS_ON,
    ATTR_IS_HEATING,
    ATTR_LAST_REASON,
    ATTR_MIN_OFF_DURATION_MIN,
    ATTR_MIN_ON_DURATION_MIN,
    ATTR_NEXT_ACTION_ALLOWED_AT,
    ATTR_ON_PERCENT,
    ATTR_PHASE,
    ATTR_SAFETY_ROOM_TEMP,
    phaseKey,
} from "./keys.js";
import { t } from "./translations.js";

/** The widget of the diagnosis of one thermostat. */
export class PelletDiagnosticsWidget extends PelletElement {
    static override properties = {
        ...PelletElement.properties,
        thermostatId: { attribute: false, type: String },
    };

    static override styles = css`
    /* The dashboard draws the card around a widget: this element only adds the
       padding of that card, so that the title of the widget sits at the same
       distance from the border as the title of a native one. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    h2 {
      font-size: 1rem;
      font-weight: 500;
      margin: 0 0 8px;
    }
    dl {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 4px 12px;
      margin: 0;
    }
    dt, dd {
      overflow-wrap: anywhere;
    }
    dt {
      color: var(--secondary-text-color);
    }
    dd {
      margin: 0;
      text-align: right;
    }
    dd.missing {
      color: var(--secondary-text-color);
    }
    h3 {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin: 12px 0 4px;
    }
    p {
      margin: 0;
      color: var(--secondary-text-color);
    }
  `;

    /** The identifier of the configuration entry of the thermostat. */
    declare thermostatId: string;

    constructor() {
        super();
        this.thermostatId = "";
    }

    protected override render(): TemplateResult {
        const hass = this.hass;
        if (hass === undefined || this.thermostatId === "") {
            return html``;
        }
        const attributes = debugAttributes(hass, this.thermostatId);
        if (attributes === undefined) {
            return html`<p>${t("diagnostics.no_sensor")}</p>`;
        }
        return html`
      <h2>${t("contribution.diagnostics.title")}</h2>
      ${this._renderState(hass, attributes)} ${this._renderGuardrails(hass, attributes)}
    `;
    }

    /** What the regulation decided: its phase, its reason and its timing. */
    private _renderState(
        hass: Hass,
        attributes: Readonly<Record<string, unknown>>,
    ): TemplateResult {
        const phase = textOf(attributes, ATTR_PHASE);
        const reason = textOf(attributes, ATTR_LAST_REASON);
        const next = textOf(attributes, ATTR_NEXT_ACTION_ALLOWED_AT);
        const heating = booleanOf(attributes, ATTR_IS_HEATING);
        const onPercent = numberOf(attributes, ATTR_ON_PERCENT);
        const level = textOf(attributes, ATTR_CURRENT_LEVEL);
        // The regulation publishes the elapsed time of the state it is in: only one
        // of the two is set, and the other is not zero.
        const elapsed =
            numberOf(attributes, ATTR_ELAPSED_ON_MIN) ??
            numberOf(attributes, ATTR_ELAPSED_OFF_MIN);
        const boostActive = booleanOf(attributes, ATTR_BOOST_ACTIVE);
        const boostUntil = textOf(attributes, ATTR_BOOST_UNTIL);

        return html`
      <dl>
        ${this._entry(t("diagnostics.phase"), t(phaseKey(phase)))}
        ${this._entry(t("diagnostics.heating"), formatBoolean(heating))}
        ${this._entry(
            t("diagnostics.on_percent"),
            onPercent === undefined
                ? missing()
                : `${Math.round(onPercent * 100)} %`,
        )}
        ${this._entry(t("diagnostics.level"), level ?? missing())}
        ${this._entry(
            t("diagnostics.elapsed"),
            elapsed === undefined ? missing() : `${formatUnit(elapsed, "min", hass, 1)}`,
        )}
        ${this._entry(t("diagnostics.reason"), formatCode(reason, "reason"))}
        ${this._entry(t("diagnostics.next"), formatTime(next, hass))}
        ${this._entry(
            t("diagnostics.boost"),
            boostActive === true
                ? `${t("common.yes")} — ${formatTime(boostUntil, hass)}`
                : formatBoolean(boostActive),
        )}
      </dl>
    `;
    }

    /** The guard-rails the regulation applied, read from what it published. */
    private _renderGuardrails(
        hass: Hass,
        attributes: Readonly<Record<string, unknown>>,
    ): TemplateResult {
        const hysteresisOn = numberOf(attributes, ATTR_HYSTERESIS_ON);
        const hysteresisOff = numberOf(attributes, ATTR_HYSTERESIS_OFF);
        const minOn = numberOf(attributes, ATTR_MIN_ON_DURATION_MIN);
        const minOff = numberOf(attributes, ATTR_MIN_OFF_DURATION_MIN);
        const cooldown = numberOf(attributes, ATTR_COOLDOWN_DURATION_MIN);
        const safety = numberOf(attributes, ATTR_SAFETY_ROOM_TEMP);

        return html`
      <h3>${t("diagnostics.guardrails")}</h3>
      <dl>
        ${this._entry(
            t("diagnostics.hysteresis"),
            hysteresisOn === undefined || hysteresisOff === undefined
                ? missing()
                : `${formatUnit(hysteresisOn, "°C", hass, 2)} / ${formatUnit(
                    hysteresisOff,
                    "°C",
                    hass,
                    2,
                )}`,
        )}
        ${this._entry(
            t("diagnostics.min_on_off"),
            minOn === undefined || minOff === undefined
                ? missing()
                : `${formatUnit(minOn, "min", hass, 0)} / ${formatUnit(
                    minOff,
                    "min",
                    hass,
                    0,
                )}`,
        )}
        ${this._entry(t("diagnostics.cooldown"), formatUnit(cooldown, "min", hass, 0))}
        ${this._entry(
            t("diagnostics.safety"),
            formatUnit(safety, "°C", hass, 1),
        )}
      </dl>
    `;
    }

    /** One label-value pair, marked as missing when the value is. */
    private _entry(label: string, value: string): TemplateResult {
        return html`
      <dt>${label}</dt>
      <dd class=${value === missing() ? "missing" : nothing}>${value}</dd>
    `;
    }
}
