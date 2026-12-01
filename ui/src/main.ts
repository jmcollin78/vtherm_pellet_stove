/**
 * The entry point of the plugin: define the elements, then declare the
 * contributions to the dashboard.
 *
 * Four contributions, none of which replaces or removes a native one:
 *
 * - `global_widget`: the overview of every pellet thermostat, on the Overview
 *   page, two columns wide and hidden when nothing uses the regulation;
 * - `thermostat_widget`: the diagnosis of one thermostat, on its overview,
 *   shown only for a thermostat that uses the regulation;
 * - `thermostat_config`: the settings of one thermostat, with the scope switch
 *   and the reset action, drawing its own save bar;
 * - `general_config`: the same card for the global entry, without the reset
 *   action, which has no target there.
 *
 * The dashboard is asked for the components of Home Assistant before the card
 * may draw a selector, so a page opened directly does not show an empty form;
 * the wait is bounded, and the card falls back to its plain elements.
 */

import { CORE_MENU_GROUPS, ensureHaControls, registerUiPlugin } from "@vtherm/dashboard-sdk";

import { PelletConfigCard } from "./config-card.js";
import { PelletDiagnosticsWidget } from "./diagnostics-widget.js";
import { isPelletThermostat, listPelletThermostats } from "./entities.js";
import { PelletOverviewWidget } from "./overview-widget.js";
import { translations } from "./translations.js";

/** The identifier of the plugin, the one registered in Python. */
const PLUGIN_ID = "vtherm_pellet_stove";

/** Define an element once: a module can be imported twice, in a reload. */
function define(tag: string, element: CustomElementConstructor): void {
    if (customElements.get(tag) === undefined) {
        customElements.define(tag, element);
    }
}

define("vtherm-pellet-config", PelletConfigCard);
define("vtherm-pellet-overview", PelletOverviewWidget);
define("vtherm-pellet-diagnostics", PelletDiagnosticsWidget);

// The selectors of the configuration card are the components of Home
// Assistant. Waiting for them is bounded by the SDK, and it never rejects: a
// missing component only means the card draws its fallback.
void ensureHaControls();

registerUiPlugin({
    id: PLUGIN_ID,
    translations,
    contributions: {
        global_widget: [
            {
                id: `${PLUGIN_ID}.widget.overview`,
                component: "vtherm-pellet-overview",
                // Two columns read as "the whole row" on a dashboard of two columns,
                // while a one-column layout keeps the table usable instead of
                // squeezing it into a full-width block it does not need.
                size: { columns: 2 },
                placement: { last: true },
                // The widget answers "which stoves do I have": an installation without
                // one must not see an empty card, so it is hidden rather than drawn
                // empty.
                visible: ({ hass }) => listPelletThermostats(hass).length > 0,
            },
        ],
        thermostat_widget: [
            {
                id: `${PLUGIN_ID}.widget.diagnostics`,
                component: "vtherm-pellet-diagnostics",
                size: { columns: 1, rows: 2 },
                placement: { last: true },
                visible: ({ hass, thermostatId }) =>
                    isPelletThermostat(hass, thermostatId),
            },
        ],
        thermostat_config: [
            {
                id: `${PLUGIN_ID}.tab.settings`,
                title: "contribution.card.title",
                icon: "mdi:stove",
                component: "vtherm-pellet-config",
                group: CORE_MENU_GROUPS.features,
                placement: { last: true },
                // The card owns its cycle: the dashboard's draft cannot save our
                // fields, so it must draw no save bar of its own.
                save_actions: "component",
                visible: ({ hass, thermostatId }) =>
                    isPelletThermostat(hass, thermostatId),
            },
        ],
        general_config: [
            {
                id: `${PLUGIN_ID}.tab.global`,
                title: "contribution.card.title",
                icon: "mdi:stove",
                component: "vtherm-pellet-config",
                group: CORE_MENU_GROUPS.features,
                placement: { last: true },
                save_actions: "component",
            },
        ],
    },
});
