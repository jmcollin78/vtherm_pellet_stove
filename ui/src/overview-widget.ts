/**
 * The Overview widget: one row per pellet thermostat.
 *
 * A row shows the friendly name of the thermostat, the phase of the regulation,
 * the last reason it published and the time its next action becomes allowed.
 * Nothing is read from the server and no service is called: everything comes
 * from the state of the diagnostic sensor, which the regulation keeps up to
 * date. The contribution is hidden when no thermostat uses the regulation, so
 * an installation that does not use the plugin sees no empty card.
 */

import type { Hass } from "@vtherm/dashboard-sdk";
import { css, html } from "lit";
import type { TemplateResult } from "lit";

import { PelletElement } from "./base.js";
import {
    debugAttributes,
    listPelletThermostats,
    textOf,
    thermostatName,
} from "./entities.js";
import { formatCode, formatTime } from "./format.js";
import {
    ATTR_LAST_REASON,
    ATTR_NEXT_ACTION_ALLOWED_AT,
    ATTR_PHASE,
    phaseKey,
} from "./keys.js";
import { t } from "./translations.js";

/** The Overview widget of the plugin. */
export class PelletOverviewWidget extends PelletElement {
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
    /* The table scrolls on a narrow screen rather than squeezing its rows. */
    .scroll {
      overflow-x: auto;
    }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    th,
    td {
      text-align: left;
      padding: 6px 8px;
      white-space: nowrap;
      border-bottom: 1px solid var(--divider-color);
    }
    th {
      font-weight: 500;
      color: var(--secondary-text-color);
      font-size: 0.875rem;
    }
    td.missing {
      color: var(--secondary-text-color);
    }
    tbody tr:last-child td {
      border-bottom: none;
    }
  `;

    protected override render(): TemplateResult {
        const hass = this.hass;
        if (hass === undefined) {
            return html``;
        }
        const thermostats = listPelletThermostats(hass);
        if (thermostats.length === 0) {
            return html``;
        }
        return html`
      <h2>${t("overview.title")}</h2>
      <div class="scroll">
        <table>
          <thead>
            <tr>
              <th>${t("overview.column.thermostat")}</th>
              <th>${t("overview.column.phase")}</th>
              <th>${t("overview.column.reason")}</th>
              <th>${t("overview.column.next")}</th>
            </tr>
          </thead>
          <tbody>
            ${thermostats.map((thermostatId) => row(hass, thermostatId))}
          </tbody>
        </table>
      </div>
    `;
    }
}

/** One row: the name of the thermostat, then what the regulation published. */
function row(hass: Hass, thermostatId: string): TemplateResult {
    const attributes = debugAttributes(hass, thermostatId);
    const phase = textOf(attributes, ATTR_PHASE);
    const reason = textOf(attributes, ATTR_LAST_REASON);
    const next = textOf(attributes, ATTR_NEXT_ACTION_ALLOWED_AT);
    return html`
    <tr>
      <td>${thermostatName(hass, thermostatId)}</td>
      <td>${t(phaseKey(phase))}</td>
      <td class=${reason === undefined ? "missing" : ""}>
        ${formatCode(reason, "reason")}
      </td>
      <td class=${next === undefined ? "missing" : ""}>
        ${formatTime(next, hass)}
      </td>
    </tr>
  `;
}
