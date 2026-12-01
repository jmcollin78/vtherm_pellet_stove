/**
 * The configuration card, shared by the thermostat menu and the general menu.
 *
 * The dashboard does not persist the configuration of a third-party plugin: its
 * draft knows nothing about our fields, and its save action would have no
 * target. The card therefore owns its whole cycle — read, edit, discard, save —
 * and declares `save_actions: "component"` in its contributions so that no
 * footer of the dashboard is drawn under it.
 *
 * Editing is deferred: the values are copied into a local draft, and nothing is
 * written until the save action. The scope switch is the one exception, and it
 * says so in the card: it creates or removes a configuration entry, a structural
 * change a draft must not be able to undo.
 *
 * The same element serves the two contributions. `thermostatId` is empty for the
 * general card, which then edits the global entry, and a non-empty thermostat
 * identifier for the card of a thermostat. Only the thermostat card offers the
 * reset action, because the reset service targets a climate and the global entry
 * designates none.
 */

import type { Hass } from "@vtherm/dashboard-sdk";
import { css, html, nothing } from "lit";
import type { TemplateResult } from "lit";

import { PelletElement } from "./base.js";
import {
    readConfig,
    saveConfig,
    setScope,
    errorCodeOf,
    type ConfigPayload,
    type FieldPayload,
    type Scope,
} from "./config-api.js";
import { climateOf } from "./entities.js";
import { cycleValuesOf, isCycleConsistent, renderCycleDiagram, renderCycleNote } from "./cycle-diagram.js";
import { selectorFor } from "./fields.js";
import {
    BOOST_DEPENDENT_KEYS,
    POWER_BOOST_KEY,
    fieldHelperKey,
    fieldLabel,
    groupsFor,
    isFieldHidden,
    isFieldInactive,
    isNumericKind,
} from "./keys.js";
import { t, translateOr, tryTranslate } from "./translations.js";

/** The domain of the reset service. */
const RESET_DOMAIN = "vtherm_pellet_stove";

/** The name of the reset service. */
const RESET_SERVICE = "reset";

/** A message shown above the actions: saved, or why the last action failed. */
interface Notice {
    readonly kind: "success" | "error";
    readonly text: string;
}

/** The configuration card of the plugin. */
export class PelletConfigCard extends PelletElement {
    static override properties = {
        ...PelletElement.properties,
        thermostatId: { attribute: false, type: String },
    };

    static override styles = css`
    /* The section sits where a native configuration section sits: the same
       margin around it, and a card of the same width. The dashboard adds no
       frame around a plugin's contribution, so this element draws the padding
       that the native sections draw around theirs. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    /* The card uses the width of the page, up to a width that stays readable,
       as the card of a native section does. */
    ha-card {
      display: block;
      max-width: 1240px;
    }
    h2 {
      font-size: 1.125rem;
      font-weight: 500;
      margin: 0 0 4px;
    }
    h3 {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin: 16px 0 4px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    p {
      margin: 0 0 12px;
      color: var(--secondary-text-color);
    }
    .field {
      margin-bottom: 12px;
      min-width: 0;
    }
    /* The fields of a section are tiles: the grid adds columns with the width,
       and a tile is at least 300 px wide, so that a name fits on one line next
       to its control. This is the grid of the native configuration sections. */
    .fields {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
      column-gap: 16px;
      align-items: start;
      margin: 12px 0 0;
    }
    .power-boost-fields {
      grid-column: 1 / -1;
      max-width: 632px;
      margin-top: 0;
    }
    /* A field with a long control, such as a list of levels or a block of
       commands, takes the whole width of the grid. */
    .field.wide {
      grid-column: 1 / -1;
    }
    /* The advanced settings are closed at first, with their number: they are set
       once, and opening them is a deliberate act. */
    .advanced {
      margin: 12px 0;
      padding: 0 12px;
      background-color: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      border-radius: var(--ha-card-border-radius, 8px);
    }
    .advanced > summary {
      display: flex;
      align-items: center;
      min-height: 44px;
      font-weight: 500;
      cursor: pointer;
      list-style: none;
    }
    .advanced > summary::-webkit-details-marker {
      display: none;
    }
    .advanced > summary::after {
      content: "";
      width: 8px;
      height: 8px;
      flex: 0 0 8px;
      margin-left: auto;
      border-right: 2px solid currentColor;
      border-bottom: 2px solid currentColor;
      transform: rotate(45deg);
      transition: transform 150ms ease;
    }
    .advanced[open] > summary::after {
      transform: rotate(225deg);
    }
    .advanced[open] > summary {
      margin-bottom: 4px;
      border-bottom: 1px solid var(--divider-color);
    }
    .error {
      color: var(--error-color);
      font-size: 0.875rem;
      margin-top: 4px;
    }
    .notice {
      border-radius: var(--ha-card-border-radius, 8px);
      padding: 8px 12px;
      margin: 12px 0;
      font-size: 0.875rem;
    }
    .notice.success {
      color: var(--success-color, var(--primary-color));
      border: 1px solid var(--success-color, var(--primary-color));
    }
    .notice.error {
      color: var(--error-color);
      border: 1px solid var(--error-color);
    }
    /* The frame is a ha-card, as in the native sections of the dashboard: the
       content and the actions use the same paddings. A version of Home Assistant
       without ha-card still renders the children, only without the frame. */
    .card-content {
      padding: 16px;
    }
    .card-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      padding: 8px 16px 16px;
    }
    .card-actions .danger {
      margin-right: auto;
    }
    /* The diagram of the cycle: drawn as an inline SVG, with the colors of the
       theme. It scales with the width of the card. */
    .diagram {
      margin: 12px 0;
    }
    .diagram svg {
      display: block;
      width: 100%;
      max-width: 560px;
      height: auto;
      overflow: visible;
    }
    .diagram .threshold {
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      stroke-dasharray: 4 3;
    }
    .diagram .threshold.target {
      stroke-dasharray: 1 3;
      opacity: 0.65;
    }
    .diagram .band {
      fill: var(--primary-color);
      opacity: 0.08;
    }
    .diagram .axis {
      stroke: var(--divider-color);
      stroke-width: 1;
    }
    .diagram .phase {
      stroke-width: 0;
    }
    .diagram .phase.burning {
      fill: var(--primary-color);
      opacity: 0.75;
    }
    .diagram .phase.off {
      fill: var(--secondary-text-color);
      opacity: 0.45;
    }
    .diagram .phase.cooldown {
      fill: var(--warning-color, var(--secondary-text-color));
      opacity: 0.75;
    }
    .diagram .label {
      font-size: 11px;
      fill: var(--secondary-text-color);
    }
    .diagram-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 16px;
      font-size: 0.8125rem;
    }
    .diagram-legend > span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .diagram-legend .swatch {
      width: 10px;
      height: 10px;
      flex: 0 0 10px;
      background: var(--secondary-text-color);
    }
    .diagram-legend .swatch.start,
    .diagram-legend .swatch.stop {
      height: 2px;
      background: var(--primary-color);
    }
    .diagram-legend .swatch.off {
      opacity: 0.45;
    }
    .diagram-legend .swatch.cooldown {
      background: var(--warning-color, var(--secondary-text-color));
    }
    .diagram-note {
      color: var(--secondary-text-color);
    }
  `;

    /** The identifier of the configuration entry of the thermostat, empty for the general card. */
    declare thermostatId: string;

    /** What the integration last answered, or `undefined` before the first read. */
    private _payload: ConfigPayload | undefined;

    /** The local copy being edited, by config key. */
    private _draft: Record<string, unknown> = {};

    /** The refused fields, by config key, as stable codes. */
    private _errors: Readonly<Record<string, string>> = {};

    /** The message shown above the actions. */
    private _notice: Notice | undefined;

    /** Whether a command is in flight. */
    private _busy = false;

    /** The message of a failed read, shown instead of the fields. */
    private _loadError: string | undefined;

    constructor() {
        super();
        this.thermostatId = "";
        this._payload = undefined;
        this._notice = undefined;
        this._loadError = undefined;
    }

    override connectedCallback(): void {
        super.connectedCallback();
        void this._load();
    }

    override updated(changed: Map<PropertyKey, unknown>): void {
        super.updated(changed);
        if (changed.has("hass") && this._payload === undefined) {
            void this._load();
        }
        if (changed.has("thermostatId") && this._payload !== undefined) {
            void this._load();
        }
    }

    /** Whether the card is the general one, which edits the global entry. */
    private get _isGeneral(): boolean {
        return this.thermostatId === "";
    }

    /** Whether the fields may be edited. */
    private get _readOnly(): boolean {
        if (this._payload === undefined || this._payload.entry_id === null) {
            return true;
        }
        // A thermostat whose values come from the global entry has nothing of its
        // own to edit: personalising it is the action that makes it editable.
        return !this._isGeneral && this._payload.scope === "global";
    }

    /** The values the card shows. */
    private get _values(): Readonly<Record<string, unknown>> {
        return this._payload?.values ?? {};
    }

    /** The config keys that differ from the saved values. */
    private get _changes(): Record<string, unknown> {
        const changes: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(this._draft)) {
            if (!sameValue(value, this._values[key])) {
                changes[key] = value;
            }
        }
        return changes;
    }

    /** Whether the draft holds unsaved changes. */
    private get _dirty(): boolean {
        return Object.keys(this._changes).length > 0;
    }

    protected override render(): TemplateResult {
        if (this.hass === undefined) {
            return html``;
        }
        if (this._loadError !== undefined) {
            return html`<ha-card>
        <div class="card-content"><p class="error">${this._loadError}</p></div>
      </ha-card>`;
        }
        if (this._payload === undefined) {
            // The first read has not answered yet: drawing empty fields would flash
            // placeholders and let the user type into a form that is about to change.
            return html``;
        }
        // The section draws its own frame, like the configuration sections of the
        // dashboard: the dashboard adds no card around a plugin's contribution.
        return html`
      <ha-card>
        <div class="card-content">
          <h2>${t("config.title")}</h2>
          ${this._renderScope(this._payload)} ${this._renderNotice()}
          ${this._renderFields(this._payload)}
          ${this._renderCycleDiagram(this._payload)}
        </div>
        ${this._renderActions(this._payload)}
      </ha-card>
    `;
    }

    // -------------------------------------------------------------------
    // Scope
    // -------------------------------------------------------------------

    /** Tell where the values come from, and offer the one immediate action. */
    private _renderScope(payload: ConfigPayload): TemplateResult {
        const global = payload.scope === "global";
        const label = t("config.scope");
        const explanation = t(
            global ? "config.scope.global" : "config.scope.dedicated",
        );
        const button = this._isGeneral
            ? nothing
            : html`
          <button
            ?disabled=${this._busy}
            @click=${() => this._toggleScope(payload.scope)}
          >
            ${this._busy
                    ? t("config.scope.pending")
                    : t(global ? "config.scope.enable" : "config.scope.disable")}
          </button>
        `;
        return html`
      <h3>${label}</h3>
      <p>${explanation}</p>
      ${global && !this._isGeneral
                ? html`<p>
            <a href="/config/integrations/integration/${RESET_DOMAIN}"
              >${t("config.scope.open_global")}</a
            >
          </p>`
                : nothing}
      <p>${t("config.scope.immediate")}</p>
      <div class="actions">${button}</div>
    `;
    }

    // -------------------------------------------------------------------
    // Fields
    // -------------------------------------------------------------------

    /** Draw the fields, grouped, in the order the integration sent them. */
    private _renderFields(payload: ConfigPayload): TemplateResult {
        const byKey = new Map<string, FieldPayload>(
            payload.fields.map((field) => [field.key, field]),
        );
        const keys = payload.fields.map((field) => field.key);
        const groups = groupsFor(keys);
        const fieldsFor = (group: (typeof groups)[number]) => {
            const visibleKeys = group.keys.filter(
                (key) => !isFieldHidden(key, this._draft),
            );
            const boostKeys =
                group.title === "group.power"
                    ? visibleKeys.filter(
                        (key) =>
                            key === POWER_BOOST_KEY ||
                            BOOST_DEPENDENT_KEYS.includes(key),
                    )
                    : [];
            const regularKeys = visibleKeys.filter(
                (key) => !boostKeys.includes(key),
            );
            const renderKeys = (fieldKeys: readonly string[]) =>
                fieldKeys.map((key) => {
                    const field = byKey.get(key);
                    return field === undefined ? nothing : this._renderField(field);
                });
            return html`
        <div class="fields">
          ${renderKeys(regularKeys)}
          ${boostKeys.length === 0
                    ? nothing
                    : html`<div class="fields power-boost-fields">
                ${renderKeys(boostKeys)}
              </div>`}
        </div>
      `;
        };
        return html`
      ${groups.map(
            (group) =>
                group.advanced
                    ? html`<details class="advanced">
                <summary>${t("config.advanced", { count: group.keys.length })}</summary>
                ${fieldsFor(group)}
              </details>`
                    : html`<h3>${t(group.title)}</h3>${fieldsFor(group)}`,
        )}
    `;
    }

    /** Draw the cycle diagram from the current draft. */
    private _renderCycleDiagram(payload: ConfigPayload): TemplateResult {
        const cycle = cycleValuesOf(this._draft);
        const unit =
            payload.fields.find((field) => field.key === "hysteresis_on")?.unit ?? "°C";
        return html`
      <h3>${t("diagram.title")}</h3>
      <div class="diagram">
        ${cycle === undefined || !isCycleConsistent(cycle)
                ? renderCycleNote()
                : renderCycleDiagram(cycle, unit)}
      </div>
    `;
    }

    /** Draw one field with its selector, its helper and its refusal. */
    private _renderField(field: FieldPayload): TemplateResult {
        const hass = this.hass;
        if (hass === undefined) {
            return html``;
        }
        const value = this._draft[field.key];
        const helper = fieldHelperKey(field.key);
        const error = this._errors[field.key];
        // A visible field whose value changes nothing is drawn disabled, following
        // the draft and not the saved values. Power-dependent fields are hidden by
        // the group renderer while their switch is off; hidden values stay in the
        // draft and are still written, so an unused setting is not lost.
        const inactive = isFieldInactive(field.key, this._draft);
        return html`
      <div class="field">
        <ha-selector
          .hass=${hass}
          .selector=${selectorFor(field, (option) =>
            tryTranslate(`option.${option}`) ?? option,
        )}
          .value=${value}
          .label=${fieldLabel(field.key, t)}
          .helper=${helper === undefined ? "" : t(helper)}
          .disabled=${this._readOnly || this._busy || inactive}
          @value-changed=${(event: CustomEvent<{ value: unknown }>) =>
                this._onFieldChanged(field, event)}
        ></ha-selector>
        ${error === undefined
                ? nothing
                : html`<div class="error">
              ${translateOr(`error.${error}`, "error.unknown")}
            </div>`}
      </div>
    `;
    }

    /** Record a change in the draft. Nothing is written before the save action. */
    private _onFieldChanged(
        field: FieldPayload,
        event: CustomEvent<{ value: unknown }>,
    ): void {
        event.stopPropagation();
        const value = coerce(field, event.detail.value);
        this._draft = { ...this._draft, [field.key]: value };
        // A field the user corrects no longer shows its old refusal, and the notice
        // of the previous save no longer describes the draft.
        if (this._errors[field.key] !== undefined) {
            const next = { ...this._errors };
            delete next[field.key];
            this._errors = next;
        }
        this._notice = undefined;
        this.requestUpdate();
    }

    // -------------------------------------------------------------------
    // Actions
    // -------------------------------------------------------------------

    /** The notice, when there is one. */
    private _renderNotice(): TemplateResult | typeof nothing {
        const notice = this._notice;
        if (notice === undefined) {
            return nothing;
        }
        return html`<div class="notice ${notice.kind}">${notice.text}</div>`;
    }

    /** The actions of the card: save, discard, and the reset on a thermostat. */
    private _renderActions(payload: ConfigPayload): TemplateResult {
        const canSave = !this._readOnly && this._dirty && !this._busy;
        // The order follows the configuration pages of Home Assistant: the reset
        // on the left, then discard, then save on the right. A destructive action
        // never sits next to the primary one.
        return html`
      <div class="card-actions actions">
        ${!this._isGeneral
                ? html`<button
              class="danger"
              ?disabled=${this._busy || payload.entry_id === null}
              @click=${() => this._reset()}
            >
              ${t("config.reset")}
            </button>`
                : nothing}
        <button
          ?disabled=${!this._dirty || this._busy}
          @click=${() => this._discard()}
        >
          ${t("config.discard")}
        </button>
        <button
          class="primary"
          ?disabled=${!canSave}
          @click=${() => this._save()}
        >
          ${this._busy ? t("config.saving") : t("config.save")}
        </button>
      </div>
      ${this._dirty ? html`<p>${t("config.dirty")}</p>` : nothing}
    `;
    }

    // -------------------------------------------------------------------
    // Commands
    // -------------------------------------------------------------------

    /** Read the effective values and reset the draft from them. */
    private async _load(): Promise<void> {
        const hass = this.hass;
        if (hass === undefined) {
            return;
        }
        this._loadError = undefined;
        try {
            const payload = await readConfig(
                hass,
                this._isGeneral ? undefined : this.thermostatId,
            );
            this._apply(payload);
        } catch (error) {
            this._loadError = translateOr(
                `error.${errorCodeOf(error) ?? ""}`,
                "error.unknown",
            );
            this.requestUpdate();
        }
    }

    /** Adopt a payload: the saved values become the new draft. */
    private _apply(payload: ConfigPayload): void {
        this._payload = payload;
        this._draft = { ...payload.values };
        this._errors = {};
        this.requestUpdate();
    }

    /** Write the changed values, in one batch. */
    private async _save(): Promise<void> {
        const hass = this.hass;
        if (hass === undefined || this._payload === undefined) {
            return;
        }
        const changes = this._changes;
        if (Object.keys(changes).length === 0) {
            return;
        }
        this._busy = true;
        this._notice = undefined;
        this.requestUpdate();
        try {
            const result = await saveConfig(
                hass,
                this._isGeneral ? undefined : this.thermostatId,
                changes,
            );
            if (result.saved) {
                this._apply(result);
                this._notice = { kind: "success", text: t("config.saved") };
            } else {
                // The refused batch is not written, so the payload still describes what
                // the regulation uses; only the errors and the draft are kept, so the
                // user can correct the faulty field without losing the other edits.
                this._payload = result;
                this._errors = result.errors;
            }
        } catch (error) {
            this._notice = {
                kind: "error",
                text: translateOr(`error.${errorCodeOf(error) ?? ""}`, "error.unknown"),
            };
        } finally {
            this._busy = false;
            this.requestUpdate();
        }
    }

    /** Drop the draft, without confirmation: nothing has been written yet. */
    private _discard(): void {
        this._draft = { ...this._values };
        this._errors = {};
        this._notice = undefined;
        this.requestUpdate();
    }

    /** Switch between the global entry and a dedicated entry, at once. */
    private async _toggleScope(current: Scope): Promise<void> {
        const hass = this.hass;
        if (hass === undefined) {
            return;
        }
        const target: Scope = current === "global" ? "dedicated" : "global";
        this._busy = true;
        this._notice = undefined;
        this.requestUpdate();
        try {
            const payload = await setScope(hass, this.thermostatId, target);
            this._apply(payload);
        } catch (error) {
            this._notice = {
                kind: "error",
                text: translateOr(`error.${errorCodeOf(error) ?? ""}`, "error.unknown"),
            };
        } finally {
            this._busy = false;
            this.requestUpdate();
        }
    }

    /** Reset the regulation of the thermostat, and report why it was refused. */
    private async _reset(): Promise<void> {
        const hass = this.hass;
        if (hass === undefined) {
            return;
        }
        const entityId = climateOf(hass, this.thermostatId);
        if (entityId === undefined) {
            this._notice = { kind: "error", text: t("error.invalid_reset_target") };
            this.requestUpdate();
            return;
        }
        this._busy = true;
        this._notice = undefined;
        this.requestUpdate();
        try {
            await hass.callService(RESET_DOMAIN, RESET_SERVICE, { entity_id: entityId });
            this._notice = { kind: "success", text: t("config.reset.success") };
            // The regulation restarts its history: the values it runs with have not
            // changed, but the diagnosis has, so the card is read again.
            await this._load();
        } catch (error) {
            this._notice = {
                kind: "error",
                text: translateOr(`error.${errorCodeOf(error) ?? ""}`, "error.unknown"),
            };
        } finally {
            this._busy = false;
            this.requestUpdate();
        }
    }
}

// ---------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------

/** Compare two values of the draft, including the lists of texts. */
function sameValue(left: unknown, right: unknown): boolean {
    if (Array.isArray(left) && Array.isArray(right)) {
        return (
            left.length === right.length &&
            left.every((item, index) => item === right[index])
        );
    }
    return left === right;
}

/**
 * Give the value of a control the type the integration validates.
 *
 * A selector reports a text for a number, and an empty text for a cleared
 * field. Sending the text would be refused as an invalid type and the error
 * would name a type the user never chose, so the conversion happens here and an
 * empty number is dropped rather than sent as `NaN`.
 */
function coerce(field: FieldPayload, value: unknown): unknown {
    if (isNumericKind(field.kind)) {
        if (typeof value === "number") {
            return field.kind === "integer" ? Math.round(value) : value;
        }
        if (typeof value === "string") {
            const trimmed = value.trim();
            if (trimmed === "") {
                return undefined;
            }
            const parsed = Number(trimmed);
            if (Number.isFinite(parsed)) {
                return field.kind === "integer" ? Math.round(parsed) : parsed;
            }
        }
        return value;
    }
    return value;
}
